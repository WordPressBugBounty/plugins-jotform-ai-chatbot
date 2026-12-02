import React, {
  useEffect, useId, useMemo, useRef, useState
} from 'react';

import introVideo from '../assets/videos/intro.mp4';
import {
  ALL_TEXTS, STEPS
} from '../constants';
import { useWizard } from '../hooks';
import { initAgent } from '../utils';
import {
  bindPreviewKeyboard, disposePreviewSession, getPreviewDesign, getPreviewTheme, listenForPreviewReady, updatePreviewSession
} from '../utils/previewEmbed';

const Preview = () => {
  const { state } = useWizard();
  const preview = useRef(null);
  const intro = useRef(null);
  const previewRoot = useRef(null);
  const introDescriptionId = useId();
  const [isIntroPlaying, setIsIntroPlaying] = useState(false);
  const reducedMotion = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)'), []);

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

  useEffect(() => {
    if (showPreview || !reducedMotion) return undefined;

    const pauseForReducedMotion = ({ matches }) => {
      if (matches && intro.current && !intro.current.paused) intro.current.pause();
    };
    pauseForReducedMotion(reducedMotion);
    reducedMotion.addEventListener?.('change', pauseForReducedMotion);
    return () => reducedMotion.removeEventListener?.('change', pauseForReducedMotion);
  }, [showPreview, reducedMotion]);

  useEffect(() => () => disposePreviewSession(preview.current), []);
  useEffect(() => listenForPreviewReady(() => preview.current), []);
  useEffect(() => {
    if (!showPreview) return undefined;
    return bindPreviewKeyboard(previewRoot.current, ALL_TEXTS.OPEN_CHATBOT_PREVIEW);
  }, [showPreview]);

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

  const toggleIntroPlayback = () => {
    const video = intro.current;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const playbackLabel = isIntroPlaying ? ALL_TEXTS.PAUSE_ANIMATION : ALL_TEXTS.PLAY_ANIMATION;

  return (
    <>
      {!showPreview ? (
        <div className='introduction'>
          <button
            type='button'
            className='introduction--playback'
            aria-label={playbackLabel}
            aria-describedby={introDescriptionId}
            title={playbackLabel}
            onClick={toggleIntroPlayback}
          >
            <video
              ref={intro}
              autoPlay={!reducedMotion?.matches}
              loop
              muted
              playsInline
              src={introVideo}
              aria-hidden='true'
              onPlay={() => setIsIntroPlaying(true)}
              onPause={() => setIsIntroPlaying(false)}
            />
          </button>
          <p id={introDescriptionId} className='sr-only'>{ALL_TEXTS.ANIMATION_DESCRIPTION}</p>
        </div>
      ) : (
        <div className='agent-preview'>
          <div className='agent-preview-bg' />
          <div id='agent-preview-root' data-layout={layout} ref={previewRoot} />
        </div>
      )}
    </>
  );
};

export default Preview;
