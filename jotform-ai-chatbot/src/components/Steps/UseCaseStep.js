import React, {
  Fragment, useEffect, useLayoutEffect, useRef, useState
} from 'react';
import {
  TabGroup, TabPanel, TabPanels
} from '@headlessui/react';
import isEmpty from 'lodash/isEmpty';
import { array } from 'prop-types';

import { saveInstallment } from '../../api';
import IconArrowRight from '../../assets/svg/IconArrowRight.svg';
import { ALL_TEXTS, PROMPTS } from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import { isMobile, toCamelCase } from '../../utils';
import PromptSuggestion from '../PromptSuggestion';
import AgentRadio from '../UI/AgentRadio';
import Button from '../UI/Button';
import Tab, { TabList } from '../UI/Tab';
import Textarea from '../UI/Textarea';
import UnauthorizedUserError from '../UnauthorizedUserError';
import SetupAutoTraining from './SetupAutoTraining';

const UseCaseStep = ({ trainingSources }) => {
  const textareaRef = useRef();
  const focusPromptAfterSelection = useRef(false);

  const { state, dispatch } = useWizard();

  const {
    prompt,
    step,
    isUseAgentLoading,
    showUnauthorizedUserError,
    trainingSetupError,
    autoTrainingDraft,
    allAgents: {
      items: existingAgents
    },
    platformSettings: {
      PLATFORM,
      PLATFORM_DOMAIN,
      PROVIDER_API_KEY,
      PROVIDER_ENV
    }
  } = state;

  const [selectedTab, setSelectedTab] = useState('create');
  const hasExistingAgents = !isEmpty(existingAgents);
  const tab = hasExistingAgents ? selectedTab : 'create';
  const [selectedAgent, setSelectedAgent] = useState('');
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const isPromptEmpty = isEmpty(prompt);
  const isEnterprise = PROVIDER_ENV === 'ENTERPRISE';

  useEffect(() => {
    dispatch(ACTION_CREATORS.resetAvatars());
    saveInstallment(`${toCamelCase(step)}Step`);
  }, []);

  useLayoutEffect(() => {
    if (!focusPromptAfterSelection.current) return;
    focusPromptAfterSelection.current = false;
    textareaRef.current?.focus();
  }, [prompt, selectedPrompt]);

  const isCreateButtonDisabled = (tab === 'create' && isPromptEmpty) || (tab === 'select' && isEmpty(selectedAgent));

  const handlePromptChange = value => {
    setSelectedPrompt(null);
    dispatch(ACTION_CREATORS.setPrompt(value));
  };

  const handlePlatformUseAgent = async () => {
    // check limit
    const result = tab !== 'select' && await waitForRequest(dispatch, ACTION_CREATORS.checkChatbotLimits(PROVIDER_API_KEY));
    const isLimitExceeded = typeof result === 'boolean' && result === true;
    if (isLimitExceeded) return;

    // use platform agent
    const data = {
      platform: PLATFORM,
      domain: PLATFORM_DOMAIN
    };

    if (tab === 'create') {
      Object.assign(data, { prompt });
      saveInstallment('createAiChatbotButton');
    }

    if (tab === 'select') {
      Object.assign(data, { existingAgentID: selectedAgent });
      saveInstallment('continueButton');
    }

    try {
      dispatch(ACTION_CREATORS.connectPlatformAgent(data, PROVIDER_API_KEY, { tryOnce: true, autoTraining: autoTrainingDraft }));
    } catch (error) {
      console.error('error while creating platform agent: ', error);
    }
  };

  const handleSuggestionSelect = suggestion => {
    if (suggestion === prompt && selectedPrompt === null) {
      textareaRef.current?.focus();
      return;
    }
    focusPromptAfterSelection.current = true;
    handlePromptChange(suggestion);
  };

  useEffect(() => {
    handlePromptChange('');
  }, [tab]);

  const getCtaText = () => {
    if (tab === 'select') return ALL_TEXTS.CONTINUE;
    if (isMobile()) return ALL_TEXTS.CREATE;
    return ALL_TEXTS.CREATE_AI_CHATBOT;
  };

  const getAgentDescription = agentData => {
    if (!agentData) return '';
    const count = agentData.totalConversationCount;
    const conversationText = count === 1 ? 'conversation' : 'conversations';
    const lastConversationDate = new Date(agentData.updated_at).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }
    );
    return `${count} ${conversationText}. Last conversation on ${lastConversationDate}`;
  };

  const handlePromptButtonClick = data => {
    const nextPrompt = selectedPrompt === data ? null : data;
    focusPromptAfterSelection.current = true;
    setSelectedPrompt(nextPrompt);
    dispatch(ACTION_CREATORS.setPrompt(nextPrompt?.text ?? ''));
    saveInstallment('promptSuggestionButton');
  };

  const handleTabChange = (index) => {
    setSelectedTab(index === 0 ? 'create' : 'select');
    saveInstallment(index === 0 ? 'useCaseStep_describeTab' : 'useCaseStep_selectFromAgentsTab');
  };

  const unauthorizedMessage = showUnauthorizedUserError && <UnauthorizedUserError />;
  const describeContent = (
    <>
      <div className='jfpContent-wrapper--customization-title'>
        <h3 id='describeAgentTitle'>{ALL_TEXTS.DESCRIBE_THE_AGENT_YOU_WANT_TO_CREATE}</h3>
      </div>
      <div className='jfpContent-wrapper--input'>
        <label
          htmlFor='promptArea'
          id='promptLabel'
          className={`jfpContent-wrapper--input-label ${isPromptEmpty ? '' : 'hidden'}`}
        >
          {ALL_TEXTS.EXAMPLE_PROVIDE_CUSTOMER_SUPPORT_BY_ANSWERING_FAQS_AND_GUIDING_USERS_THROUGH}
        </label>
        <Textarea
          id='promptArea'
          ref={textareaRef}
          style={{ height: '120px' }}
          onChange={(e => handlePromptChange(e.target.value))}
          value={prompt}
          aria-labelledby='describeAgentTitle'
          aria-describedby={isPromptEmpty ? 'promptLabel' : undefined}
        />
        {!isEnterprise && (
          <PromptSuggestion
            ref={textareaRef}
            inputValue={prompt}
            onSelect={handleSuggestionSelect}
          />
        )}
      </div>
      <div className='jfpContent-wrapper--buttons' role='region' aria-label='Select one of the prompt examples'>
        {PROMPTS.map(data => (
          <Button
            key={data.id}
            rounded
            size='small'
            colorStyle='secondary'
            variant='filled'
            onClick={() => handlePromptButtonClick(data)}
            aria-pressed={selectedPrompt === data}
          >
            {data.buttonText}
          </Button>
        ))}
      </div>
    </>
  );
  const agentOptions = hasExistingAgents && (
    <fieldset className='jfpContent-wrapper--select-agent' tabIndex={-1}>
      <legend className='sr-only'>{ALL_TEXTS.SELECT_FROM_AGENTS}</legend>
      {existingAgents.map(agent => (
        <AgentRadio
          key={agent.id}
          name='selectedAgent'
          value={agent.uuid}
          checked={agent.uuid === selectedAgent}
          onChange={() => setSelectedAgent(agent.uuid)}
          avatarImage={agent.avatarIconLink}
          label={agent.title}
          description={getAgentDescription(agent)}
        />
      ))}
    </fieldset>
  );

  return (
    <>
      <div className='jfpContent-wrapper--title'>
        <h2 id='setupYourAIChatbot'>{ALL_TEXTS.SETUP_YOUR_AI_CHATBOT}</h2>
        <p>{ALL_TEXTS.USE_TEMPLATE_READY_OR_START_FROM_SCRATCH}</p>
      </div>
      {hasExistingAgents ? (
        <TabGroup as={Fragment} selectedIndex={tab === 'create' ? 0 : 1} onChange={handleTabChange} manual>
          <TabList className='jfpContent-wrapper--tabs' aria-labelledby='setupYourAIChatbot'>
            <div
              className='jfpContent-wrapper--tabs-toggle-active'
              style={{
                transform: tab === 'create'
                  ? 'translateX(0%) translateY(-50%)'
                  : 'translateX(100%) translateY(-50%)'
              }}
              aria-hidden='true'
            />
            <Tab className='tab-button'>{ALL_TEXTS.DESCRIBE}</Tab>
            <Tab className='tab-button'>{ALL_TEXTS.SELECT_FROM_AGENTS}</Tab>
          </TabList>
          <TabPanels className='jfpContent-wrapper--use-cases'>
            <TabPanel tabIndex={-1}>{describeContent}</TabPanel>
            <TabPanel tabIndex={-1}>{agentOptions}</TabPanel>
            {unauthorizedMessage}
          </TabPanels>
        </TabGroup>
      ) : (
        <div className='jfpContent-wrapper--use-cases'>
          {describeContent}
          {unauthorizedMessage}
        </div>
      )}
      {trainingSetupError && (
        <p role='alert' className='jfMaterialEditor--error-message'>
          {trainingSetupError === 'validation' ? ALL_TEXTS.TRAINING_SETUP_VALIDATION_ERROR : ALL_TEXTS.TRAINING_SETUP_CONNECTION_ERROR}
        </p>
      )}
      <div className='jfpContent-wrapper--actions'>
        <SetupAutoTraining
          enabled={autoTrainingDraft.enabled}
          onEnabledChange={enabled => dispatch(ACTION_CREATORS.setAutoTrainingDraft({ enabled }))}
          training={{
            sources: trainingSources,
            selection: autoTrainingDraft,
            setSelection: selection => dispatch(ACTION_CREATORS.setAutoTrainingDraft(selection))
          }}
        />
        <Button
          loader={isUseAgentLoading}
          endIcon={<IconArrowRight />}
          onClick={handlePlatformUseAgent}
          disabled={isCreateButtonDisabled}
          className='forCreateAgent buttonRTL btn-pos-right'
        >
          {getCtaText()}
        </Button>
      </div>
    </>
  );
};

UseCaseStep.propTypes = { trainingSources: array };

export default UseCaseStep;
