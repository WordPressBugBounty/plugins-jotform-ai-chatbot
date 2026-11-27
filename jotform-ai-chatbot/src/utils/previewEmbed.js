import {
  AUTO_OPEN_CHAT_VALUES, THEME_CUSTOMIZATION_KEYS, VERBAL_TOGGLE
} from '../constants';

const CHAT_THEME_KEYS = new Set([
  ...Object.values(THEME_CUSTOMIZATION_KEYS),
  'activeTheme', 'chatRightFormTitleColor', 'inputBackground', 'pageBackgroundStart', 'pageBackgroundEnd',
  'themePrimaryColor', 'themeSecondaryColor'
]);

export const getPreviewTheme = theme => Object.fromEntries(
  Object.entries(theme).filter(([key, value]) => CHAT_THEME_KEYS.has(key) && typeof value === 'string' && value.length > 0)
);

const sendPreviewTheme = (embed, theme) => {
  if (Object.keys(theme).length) embed?.postMessageToAgent?.({ type: 'wordpress-preview-theme', payload: theme });
};

const sendPreviewAvatar = (embed, avatar) => {
  const payload = Object.fromEntries(Object.entries(avatar).filter(([, value]) => value));
  if (Object.keys(payload).length) embed?.postMessageToAgent?.({ type: 'wordpress-preview-avatar', payload });
};

const sendPreviewIdentity = (embed, identity) => {
  const payload = Object.fromEntries(Object.entries(identity).filter(([, value]) => typeof value === 'string'));
  if (Object.keys(payload).length) embed?.postMessageToAgent?.({ type: 'wordpress-preview-identity', payload });
};

const restartPreviewChat = embed => embed?.postMessageToAgent?.({ type: 'wordpress-preview-restart-chat' });

export const listenForPreviewReady = getSession => {
  const onMessage = event => {
    if (event.data?.type !== 'wordpress-preview-theme-ready') return;

    const frame = document.querySelector('#agent-preview-root iframe[title="Embedded Agent"]');
    if (!frame?.src || !frame.contentWindow || event.source !== frame.contentWindow
      || event.origin !== new URL(frame.src).origin) return;
    const session = getSession();
    if (session) {
      sendPreviewTheme(session.embed, session.settings.chatTheme);
      sendPreviewAvatar(session.embed, session.settings.chatAvatar);
      sendPreviewIdentity(session.embed, session.settings.chatIdentity);
      session.ready = true;
      if (session.restartChatOnReady) {
        session.restartChatOnReady = false;
        restartPreviewChat(session.embed);
      }
    }
  };
  window.addEventListener('message', onMessage);
  return () => window.removeEventListener('message', onMessage);
};

export const getPreviewDesign = ({
  agentBackgroundStart, agentBackgroundEnd, chatBackground, inputTextColor, sendButtonBackground, sendButtonIconColor
} = {}) => ({
  ...(agentBackgroundStart && agentBackgroundEnd && { background: `linear-gradient(180deg, ${agentBackgroundStart} 0%, ${agentBackgroundEnd} 100%)` }),
  chatBackgroundColor: chatBackground,
  inputTextColor,
  buttonBackgroundColor: sendButtonBackground,
  buttonIconColor: sendButtonIconColor
});

const changedValues = (previous, current) => Object.fromEntries(
  Object.entries(current).filter(([key, value]) => value !== undefined && previous[key] !== value)
);

export const disposePreviewSession = session => {
  clearTimeout(session?.autoOpenTimer);
  session?.embed?.unmount?.();
};

export const updatePreviewSession = (session, settings) => {
  if (!session || session.embed === null) return null;

  const { settings: previous, embed } = session;
  if (settings.agentId !== previous.agentId || settings.layout !== previous.layout) return null;
  if (!embed) return { ...session, settings };

  const {
    customizations, design, chatAvatar, chatIdentity, chatBehavior, chatTheme
  } = settings;
  const { greeting, greetingMessage, pulse } = customizations;
  const popoverChanges = changedValues(previous.customizations, customizations);
  const behaviorChanges = changedValues(previous.chatBehavior, chatBehavior);
  const greetingToggled = 'greeting' in popoverChanges;
  const greetingChanged = greetingToggled || 'greetingMessage' in popoverChanges;
  const pulseToggled = 'pulse' in popoverChanges;
  const pulseChanged = pulseToggled || greetingChanged;
  const autoOpenChanged = 'autoOpenChatIn' in popoverChanges;
  const greetingText = greeting === VERBAL_TOGGLE.YES ? (greetingMessage ?? '') : '';
  const showPulsePreview = pulseToggled && greeting === VERBAL_TOGGLE.YES;
  const showLanguageGreeting = 'language' in behaviorChanges && Boolean(greetingText);
  const withPulse = Boolean(greetingText) && pulse === VERBAL_TOGGLE.YES;
  const refreshGreeting = greetingChanged || (pulseChanged && withPulse) || showLanguageGreeting;
  const avatarChanges = changedValues(previous.chatAvatar, chatAvatar);
  const designChanges = changedValues(previous.design, design);

  if (avatarChanges.avatarIconLink) embed.setAgentAvatarURL?.(avatarChanges.avatarIconLink);
  sendPreviewAvatar(embed, avatarChanges);
  sendPreviewIdentity(embed, changedValues(previous.chatIdentity, chatIdentity));
  if (Object.keys(designChanges).length) embed.updateContainerDesign?.(designChanges);
  sendPreviewTheme(embed, changedValues(previous.chatTheme, chatTheme));

  let { autoOpenTimer } = session;
  if (greetingToggled || showPulsePreview || showLanguageGreeting) {
    clearTimeout(autoOpenTimer);
    autoOpenTimer = undefined;
    embed.setIsOpened?.(false);
  } else if (autoOpenChanged && embed.setIsOpened) {
    clearTimeout(autoOpenTimer);
    autoOpenTimer = undefined;
    const { autoOpenChatIn } = customizations;
    embed.setIsOpened(autoOpenChatIn === AUTO_OPEN_CHAT_VALUES.ALWAYS_OPEN);
    if (Number(autoOpenChatIn) > 1) {
      autoOpenTimer = setTimeout(() => embed.setIsOpened(true), Number(autoOpenChatIn));
    }
  }

  // The SDK takes launcher settings at the top level and stores their raw values in customizations.
  if (Object.keys(popoverChanges).length) {
    embed.updateChatbotCustomizations?.({
      ...popoverChanges,
      ...(refreshGreeting && { greetingMessage: greetingText }),
      ...(pulseChanged && { pulse: withPulse ? VERBAL_TOGGLE.YES : VERBAL_TOGGLE.NO }),
      customizations: {
        ...popoverChanges,
        ...(greetingChanged && { greeting, greetingMessage })
      }
    });
  }
  if (refreshGreeting) embed.setTooltip?.(greetingText, { timeout: 10000, withPulse });

  const behaviorChanged = Object.keys(behaviorChanges).length > 0;
  if (behaviorChanged && session.ready) restartPreviewChat(embed);

  return {
    ...session,
    settings,
    autoOpenTimer,
    restartChatOnReady: !session.ready && (session.restartChatOnReady || behaviorChanged)
  };
};
