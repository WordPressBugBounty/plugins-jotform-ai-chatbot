import React, { useEffect, useRef } from 'react';

import introVideo from '../assets/videos/intro.mp4';
import {
  ALL_TEXTS, STEPS
} from '../constants';
import { useWizard } from '../hooks';
import { initAgent } from '../utils';
import {
  disposePreviewSession, getPreviewDesign, getPreviewTheme, listenForPreviewReady, updatePreviewSession
} from '../utils/previewEmbed';

const Preview = () => {
  const { state } = useWizard();
  const preview = useRef(null);

  const {
    step,
    previewAgentId,
    agentName,
    agentNameDraft,
    agentRole,
    agentRoleDraft,
    agentLanguage,
    agentToneOfVoice,
    agentChattiness,
    persona,
    customizations,
    selectedAvatar,
    themeCustomizations,
    themePreview,
    themeName
  } = state;
  const showPreview = ![STEPS.INITIAL, STEPS.USECASE_SELECTION].includes(step);
  const { avatarLink, avatarIconLink } = selectedAvatar;
  const {
    greeting, greetingMessage, pulse, position, autoOpenChatIn, layout
  } = customizations;

  useEffect(() => () => disposePreviewSession(preview.current), []);
  useEffect(() => listenForPreviewReady(() => preview.current), []);

  useEffect(() => {
    if (!showPreview || !previewAgentId) {
      disposePreviewSession(preview.current);
      preview.current = null;
      return undefined;
    }

    const theme = { ...themeCustomizations, ...themePreview };
    const { background, inputTextColor } = getPreviewDesign(theme);
    const settings = {
      agentId: previewAgentId,
      layout,
      chatAvatar: { avatarLink, avatarIconLink },
      chatIdentity: {
        name: agentNameDraft?.trim() || agentName,
        role: agentRoleDraft ?? agentRole
      },
      chatBehavior: {
        language: agentLanguage, tone: agentToneOfVoice, chattiness: agentChattiness, persona
      },
      customizations: {
        greeting, greetingMessage, pulse, position, autoOpenChatIn
      },
      design: { background, inputTextColor },
      chatTheme: getPreviewTheme({ ...theme, activeTheme: theme.activeTheme ?? themeName })
    };

    const updatedPreview = updatePreviewSession(preview.current, settings);
    if (updatedPreview) {
      preview.current = updatedPreview;
      return undefined;
    }

    disposePreviewSession(preview.current);
    preview.current = null;
    const controller = new AbortController();
    const refreshAgent = async () => {
      const embed = await initAgent({
        agentId: previewAgentId,
        customizations,
        customAvatarUrl: avatarIconLink,
        ...theme
      }, controller.signal);
      if (!controller.signal.aborted) preview.current = { embed, settings };
    };

    refreshAgent();
    return () => controller.abort();
  }, [
    showPreview,
    previewAgentId,
    agentName,
    agentNameDraft,
    agentRole,
    agentRoleDraft,
    agentLanguage,
    agentToneOfVoice,
    agentChattiness,
    persona,
    avatarLink,
    avatarIconLink,
    customizations,
    themeCustomizations,
    themePreview,
    themeName
  ]);

  return (
    <>
      {!showPreview ? (
        <div className='introduction'>
          <video
            autoPlay
            loop
            muted
            playsInline
            src={introVideo}
            title={ALL_TEXTS.ANIMATION_TITLE}
          />
        </div>
      ) : (
        <div className='agent-preview'>
          <div className='agent-preview-bg' />
          <div id='agent-preview-root' data-layout={layout} />
        </div>
      )}
    </>
  );
};

export default Preview;
