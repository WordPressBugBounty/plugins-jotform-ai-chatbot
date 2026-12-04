import React, { useCallback, useEffect, useMemo } from 'react';

import { saveAgentId } from '../api';
import { PLATFORMS, STEPS, TAB_STEPS } from '../constants';
import { useWizard } from '../hooks';
import { ACTION_CREATORS, waitForRequest } from '../store';
import {
  awaitFor, getRootElement, isConversationsPage, isGuest, isSettingsPage,
  toggleConversationItems
} from '../utils';
import ConnectionRecovery from './ConnectionRecovery';
import Footer from './Footer';
import Header from './Header';
import { LimitWarningBanner } from './LimitWarningBanner';
import { openLimitDialog } from './openLimitDialog';
import Preview from './Preview';
import {
  AiPersonaStep, ConversationsStep, InitialStep,
  KnowledgeStep, LoadingStep, StyleStep, UseCaseStep,
  VisibilityStep
} from './Steps';
import SettingsStep from './Steps/SettingsStep';
import WizardTabs from './WizardTabs';

const Wizard = props => {
  const { state, dispatch } = useWizard();

  const {
    user,
    step,
    previewAgentId,
    platformAgentError,
    isInitialLoading,
    isUseAgentLoading,
    tryGetPlatformAgentOnce,
    pendingTrainingConnection,
    isInitialPlatformSettingsReady,
    isPlatformSettingsLoading,
    isLimitDialogVisible,
    allAgents: {
      loading: allAgentsLoading
    },
    platformSettings: {
      PLATFORM_DOMAIN,
      PLATFORM_AGENT_ID,
      PLATFORM_AUTO_TRAINING,
      PLATFORM_AGENT_DISCONNECTED,
      PROVIDER_URL,
      PROVIDER_API_KEY,
      PLATFORM_PLUGIN_VERSION
    }
  } = state;

  // read current step from URL
  useEffect(() => {
    if (!previewAgentId) return;
    const searchParams = new URLSearchParams(window.location.href);
    const urlStep = searchParams.get('current_tab')?.toUpperCase();
    if (Object.values(STEPS).includes(urlStep)) {
      dispatch(ACTION_CREATORS.setStep(urlStep));
    }
  }, [previewAgentId]);

  // save agent id to platform
  useEffect(() => {
    if (previewAgentId) {
      if (PLATFORM_AUTO_TRAINING?.agentId !== previewAgentId) saveAgentId(previewAgentId);
      toggleConversationItems({ action: 'show' });
    } else {
      toggleConversationItems({ action: 'hide' });
    }
  }, [previewAgentId]);

  useEffect(() => {
    if (!isLimitDialogVisible) return;
    try {
      openLimitDialog({
        utmContent: 'wordpress-plugin',
        container: getRootElement('#modal-root'),
        providerUrl: PROVIDER_URL,
        onClose: () => dispatch(ACTION_CREATORS.setIsLimitDialogVisible(false))
      });
    } catch (e) {
      dispatch(ACTION_CREATORS.setIsLimitDialogVisible(false));
    }
  }, [isLimitDialogVisible]);

  // fetch agent
  const fetchAgent = useCallback(async () => {
    let nextStep = STEPS.AI_PERSONA;
    if (isConversationsPage()) {
      nextStep = STEPS.CONVERSATIONS;
    }
    if (isSettingsPage()) {
      nextStep = STEPS.SETTINGS;
    }
    const data = {
      domain: PLATFORM_DOMAIN,
      platform: PLATFORMS.WORDPRESS,
      agentID: pendingTrainingConnection?.agentId || PLATFORM_AGENT_ID || ''
    };
    const shouldSkipFetch = PLATFORM_AGENT_DISCONNECTED && !tryGetPlatformAgentOnce && !pendingTrainingConnection;
    await waitForRequest(dispatch, ACTION_CREATORS.loadPlatformAgent(data, PROVIDER_API_KEY, shouldSkipFetch, nextStep, pendingTrainingConnection?.autoTraining));
  }, [PROVIDER_API_KEY, PLATFORM_DOMAIN, PLATFORM_AGENT_ID, PLATFORM_AGENT_DISCONNECTED, tryGetPlatformAgentOnce, pendingTrainingConnection]);

  // fetch existing agents
  const fetchExistingAgents = useCallback(() => {
    if (!PROVIDER_API_KEY) return;

    dispatch(ACTION_CREATORS.loadAllAgents(PROVIDER_API_KEY));
  }, [PROVIDER_API_KEY]);

  // fetch platform agent & existing agents if user is logged in
  useEffect(() => {
    const initFlow = () => {
      const shouldFetchAgent = user && !isGuest(user) && PROVIDER_API_KEY;
      if (!shouldFetchAgent) return;
      fetchExistingAgents();
      fetchAgent();
    };
    initFlow();
  }, [user, PROVIDER_API_KEY]);

  // try fetch platform agent once to handle 502 use agent error
  useEffect(() => {
    if (!tryGetPlatformAgentOnce) return;
    const awaitAndFetchAgent = async () => {
      await awaitFor(8000);
      await fetchAgent();
      dispatch(ACTION_CREATORS.setTryGetPlatformAgentOnce(false));
    };
    awaitAndFetchAgent();
  }, [tryGetPlatformAgentOnce]);

  // is spinner loader visible
  const isSpinnerLoaderVisible = useMemo(() => (
    (isPlatformSettingsLoading && !PROVIDER_API_KEY) || (PROVIDER_API_KEY
      && (isInitialLoading
        || !isInitialPlatformSettingsReady
        || allAgentsLoading))), [
    PROVIDER_API_KEY,
    isInitialLoading,
    allAgentsLoading,
    isPlatformSettingsLoading,
    isInitialPlatformSettingsReady
  ]);

  // is agent loader visible
  const isAgentLoaderVisible = useMemo(() => (
    isUseAgentLoading || tryGetPlatformAgentOnce), [
    isUseAgentLoading,
    tryGetPlatformAgentOnce
  ]);

  const isRecoveryVisible = !!platformAgentError && !isSettingsPage();
  const isLoaderVisible = !isRecoveryVisible && (isSpinnerLoaderVisible || isAgentLoaderVisible);

  const publishAgent = ({ key = 'embed' }) => waitForRequest(dispatch, ACTION_CREATORS.savePublishedEmbed(key));

  const unpublishAgent = async () => {
    await publishAgent({ key: 'unpublish' });
    dispatch(ACTION_CREATORS.setIsPublished(false));
  };

  // all steps appear in this order
  const stepMap = {
    [STEPS.INITIAL]: InitialStep,
    [STEPS.USECASE_SELECTION]: UseCaseStep,
    [STEPS.VISIBILITY]: VisibilityStep,
    [STEPS.AI_PERSONA]: AiPersonaStep,
    [STEPS.STYLE]: StyleStep,
    [STEPS.KNOWLEDGE]: KnowledgeStep,
    [STEPS.CONVERSATIONS]: ConversationsStep,
    [STEPS.SETTINGS]: SettingsStep
  };

  const CurrentStep = stepMap[step];
  const isBuilderStep = TAB_STEPS.some(({ name }) => name === step);
  const disconnectAgent = async () => {
    await waitForRequest(dispatch, ACTION_CREATORS.disconnectWebsiteAgent());
    fetchExistingAgents();
    if (isSettingsPage() || isConversationsPage()) {
      window.location.assign('admin.php?page=jotform_ai_chatbot');
    }
  };

  return (
    <>
      <LimitWarningBanner />
      {!platformAgentError && [STEPS.AI_PERSONA, STEPS.STYLE, STEPS.VISIBILITY, STEPS.KNOWLEDGE, STEPS.CONVERSATIONS, STEPS.SETTINGS].includes(step)
        && <Header publishAgent={publishAgent} unpublishAgent={unpublishAgent} />}
      <div
        data-step={step}
        className={`jfpChatbot-container jfpChatbot-container--platformmode${isLoaderVisible ? ' wizard-loading' : ''}${isRecoveryVisible ? ' jfpChatbot-container--connection-error' : ''}`}
      >
        <LoadingStep isVisible={isLoaderVisible} type={isAgentLoaderVisible ? 'text' : 'default'} />
        {isRecoveryVisible && (
          <ConnectionRecovery
            error={platformAgentError}
            isRetrying={isInitialLoading}
            onRetry={fetchAgent}
            onDisconnect={disconnectAgent}
          />
        )}
        {!isLoaderVisible && !isRecoveryVisible && (
          <>
            <div className='jfpContent-wrapper' data-step={step}>
              {isBuilderStep ? (
                <WizardTabs>
                  <CurrentStep {...props} unpublishAgent={unpublishAgent} />
                </WizardTabs>
              ) : (
                <CurrentStep {...props} unpublishAgent={unpublishAgent} />
              )}
            </div>
            {![STEPS.CONVERSATIONS, STEPS.SETTINGS].includes(step) && <Preview />}
          </>
        )}
      </div>
      <Footer platformDomain={PLATFORM_DOMAIN} platformPluginVersion={PLATFORM_PLUGIN_VERSION} />
    </>
  );
};

export default Wizard;
