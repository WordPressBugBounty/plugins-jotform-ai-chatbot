import React, { useEffect, useRef } from 'react';

import introVideo from '../assets/videos/intro.mp4';
import { ALL_TEXTS, STEPS, VERBAL_TOGGLE } from '../constants';
import { useWizard } from '../hooks';
import { initAgent } from '../utils';

const Preview = () => {
  const { state } = useWizard();
  const preview = useRef(null);

  const {
    step,
    previewAgentId,
    customizations,
    selectedAvatar,
    themeCustomizations,
    agentName,
    agentRole,
    agentChattiness,
    agentLanguage,
    agentToneOfVoice,
    persona,
    materials,
    refreshPreviewForAvatar
  } = state;
  const showPreview = ![STEPS.INITIAL, STEPS.USECASE_SELECTION].includes(step);
  const avatarIcon = selectedAvatar.avatarIconLink;

  useEffect(() => {
    if (!showPreview) {
      preview.current = null;
      return undefined;
    }

    const { greeting, greetingMessage, ...layout } = customizations;
    // These settings still depend on a fresh iframe or on the saved agent.
    const reloadInputs = [
      previewAgentId, refreshPreviewForAvatar, agentName, agentRole, agentLanguage,
      agentToneOfVoice, agentChattiness, persona, themeCustomizations, materials, JSON.stringify(layout)
    ];
    const previous = preview.current;
    const avatarChanged = previous?.avatarIcon !== avatarIcon;
    const greetingChanged = previous?.greeting !== greeting || previous?.greetingMessage !== greetingMessage;
    const showGreeting = greeting === VERBAL_TOGGLE.YES;
    const canUpdateGreeting = !showGreeting || Boolean(greetingMessage);
    const snapshot = {
      reloadInputs, avatarIcon, greeting, greetingMessage
    };
    const updateGreeting = embed => {
      const text = showGreeting ? greetingMessage : '';
      embed.updateChatbotCustomizations({ greetingMessage: text, customizations: { greeting, greetingMessage } });
      embed.setTooltip?.(text, { timeout: 10000, withPulse: customizations.pulse === VERBAL_TOGGLE.YES });
    };

    if (previous?.embed && previous.reloadInputs.every((input, index) => input === reloadInputs[index])
      && (!avatarChanged || (avatarIcon && previous.embed.setAgentAvatarURL))
      && (!greetingChanged || (canUpdateGreeting && previous.embed.updateChatbotCustomizations))) {
      if (avatarChanged) previous.embed.setAgentAvatarURL(avatarIcon);
      if (greetingChanged) updateGreeting(previous.embed);
      preview.current = { ...snapshot, embed: previous.embed };
      return undefined;
    }

    const controller = new AbortController();
    const refreshAgent = async () => {
      const embed = await initAgent({
        agentId: previewAgentId,
        customizations,
        customAvatarUrl: avatarIcon,
        ...themeCustomizations
      }, controller.signal);
      if (controller.signal.aborted) return;
      if (previous && greetingChanged && canUpdateGreeting && embed?.updateChatbotCustomizations) updateGreeting(embed);
      preview.current = { ...snapshot, embed };
    };

    refreshAgent();
    return () => controller.abort();
  }, [
    showPreview,
    previewAgentId,
    avatarIcon,
    refreshPreviewForAvatar,
    agentName,
    agentRole,
    agentLanguage,
    agentToneOfVoice,
    customizations,
    agentChattiness,
    persona,
    themeCustomizations,
    materials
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
          <div id='agent-preview-root' />
        </div>
      )}
    </>
  );
};

export default Preview;
