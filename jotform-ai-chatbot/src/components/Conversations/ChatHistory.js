import React, { forwardRef, useId } from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { bool, object } from 'prop-types';

import '../../styles/conversation-channels.scss';

import ConversationEmpty from '../../assets/svg/conversation-empty.svg';
import { ALL_TEXTS, DYNAMIC_TEXTS, THEME_CUSTOMIZATION_KEYS } from '../../constants';
import { useWizard } from '../../hooks';
import { formatDate } from '../../utils';
import ConversationAvatar from './ConversationAvatar';
import { getConversationDetails } from './conversationDetails';
import GmailMessage, {
  GMAIL_DRAFT_CREATED, GMAIL_DRAFT_SENT, hasGmailBody
} from './GmailMessage';
import InstagramMedia, { getInstagramMediaUrl } from './InstagramMedia';
import WooCommerceActions from './WooCommerceActions';

const getChatHTML = content => DOMPurify.sanitize(marked(typeof content === 'string' ? content : ''));

const ChatHistory = forwardRef(({ chat, conversation, loading }, ref) => {
  const { state } = useWizard();
  const transcriptId = useId();
  const keyboardHintId = `${transcriptId}-keyboard`;
  const {
    themeCustomizations, agentName, previewAgentId, platformSettings = {}
  } = state;
  const { platform, name } = getConversationDetails(conversation);
  const isGmail = platform === 'gmail';
  const messages = Array.isArray(chat?.chatHistory) ? chat.chatHistory : [];
  const agentAvatarStyle = {
    background: `linear-gradient(180deg, ${themeCustomizations[THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR]} 0%, ${themeCustomizations[THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR]} 100%)`
  };

  const moveMessageFocus = event => {
    const { key, currentTarget, target } = event;
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const items = Array.from(currentTarget.querySelectorAll(':scope > ol > li'));
    const currentIndex = items.indexOf(target);
    if (!items.length || (target !== currentTarget && currentIndex === -1)) return;

    const lastIndex = items.length - 1;
    let nextIndex;
    switch (key) {
      case 'ArrowDown':
        nextIndex = Math.min(currentIndex + 1, lastIndex);
        break;
      case 'ArrowUp':
        nextIndex = currentIndex === -1 ? lastIndex : Math.max(currentIndex - 1, 0);
        break;
      case 'Home':
        nextIndex = 0;
        break;
      default:
        nextIndex = lastIndex;
    }

    event.preventDefault();
    items[nextIndex].focus();
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Keep transcript and message semantics while supporting arrow navigation.
    <div
      ref={ref}
      className='jfpContent-wrapper--conversations-chats-wrapper'
      role='region'
      aria-label={conversation ? DYNAMIC_TEXTS.CONVERSATION_MESSAGES_WITH(name) : ALL_TEXTS.CONVERSATION_MESSAGES}
      aria-busy={loading || undefined}
      aria-describedby={messages.length ? keyboardHintId : undefined}
      onKeyDown={moveMessageFocus}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users must be able to scroll the transcript.
      tabIndex={messages.length ? 0 : -1}
    >
      {messages.length > 0 && (
        <p id={keyboardHintId} className='sr-only'>{ALL_TEXTS.CONVERSATION_KEYBOARD_HINT}</p>
      )}
      {messages.length > 0 && (
        // eslint-disable-next-line jsx-a11y/no-redundant-roles -- Preserve list semantics in Safari when list markers are hidden.
        <ol role='list' className='jfpContent-wrapper--conversations-chats-list'>
          {messages.map((msg, index) => {
            const isDraftEmail = isGmail && msg.answer_type === GMAIL_DRAFT_CREATED;
            const isSentEmail = isGmail && msg.answer_type === GMAIL_DRAFT_SENT;
            if (isGmail && !isDraftEmail && !isSentEmail && !hasGmailBody(msg.content)) return null;

            const messageId = `${transcriptId}-${index}`;
            const time = formatDate(new Date(msg.created_at).toLocaleString());
            const isUser = msg.type === 'USER' && !isSentEmail;
            const avatarName = isUser ? name : agentName;
            const showAvatar = typeof msg.avatar_url === 'string' && !['podo', 'gravatar'].some(sub => msg.avatar_url.toLowerCase().includes(sub));
            const messageProps = msg.props ?? {};
            const story = platform === 'instagram' && isUser ? messageProps.storyUrl : '';
            const post = platform === 'instagram' && messageProps.isInstagramComment === '1' ? messageProps.postUrl : '';
            const media = story || post;
            const mediaUrl = media && getInstagramMediaUrl(media, {
              providerUrl: platformSettings.PROVIDER_URL,
              apiKey: platformSettings.PROVIDER_API_KEY,
              agentId: previewAgentId,
              chatId: conversation?.id,
              messageId: msg.uuid
            });

            return (
              <li
                key={msg.uuid}
                tabIndex={-1}
                aria-label={isSentEmail ? ALL_TEXTS.GMAIL_EMAIL_SENT : undefined}
                aria-labelledby={isSentEmail ? undefined : `${messageId}-sender`}
                aria-describedby={`${messageId}-time ${messageId}-body`}
                className={`jfpContent-wrapper--conversations-chats-box ${isUser ? 'user' : 'agent'}`}
              >
                <div className='jfpContent-wrapper--conversations-chats-message-container'>
                  <div className='jfpContent-wrapper--conversations-chats-avatar'>
                    <ConversationAvatar
                      src={showAvatar ? msg.avatar_url : undefined}
                      alt=''
                      name={isGmail && avatarName !== ALL_TEXTS.ANONYMOUS ? avatarName : undefined}
                      style={isUser ? undefined : agentAvatarStyle}
                    />
                  </div>
                  <div className='jfpContent-wrapper--conversations-chats-message-wrapper'>
                    {!isSentEmail && (
                      <span id={`${messageId}-sender`} className='sr-only'>{DYNAMIC_TEXTS.MESSAGE_FROM(avatarName || ALL_TEXTS.AI_AGENT)}</span>
                    )}
                    <span id={`${messageId}-time`} className='jfpContent-wrapper--conversations-chats-time'>{time}</span>
                    <div id={`${messageId}-body`} className='jfpContent-wrapper--conversations-chats-message'>
                      {isGmail ? <GmailMessage message={msg} agentName={agentName} /> : (
                        <div dangerouslySetInnerHTML={{ __html: getChatHTML(msg.content) }} />
                      )}
                      {media && (
                        <InstagramMedia
                          key={media}
                          src={mediaUrl || undefined}
                          permalink={messageProps.contentInstagramLink}
                          label={story ? ALL_TEXTS.INSTAGRAM_STORY : ALL_TEXTS.INSTAGRAM_POST}
                        />
                      )}
                      {!isUser && !isGmail && <WooCommerceActions action={msg.action} />}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {loading && <p className='sr-only'>{ALL_TEXTS.LOADING}</p>}
      {!chat && !loading && (
        <div className='jfpContent-wrapper--conversations-chats-noresult'>
          <ConversationEmpty className='jfpContent-wrapper--conversations-chats-noresult-icon' />
          <h3 className='jfpContent-wrapper--conversations-chats-noresult-title'>{ALL_TEXTS.YOU_DONT_HAVE_ANY_CONVERSATIONS}</h3>
          <p className='jfpContent-wrapper--conversations-chats-noresult-desc'>{ALL_TEXTS.CONVERSATIONS_WILL_BE_LISTED_HERE}</p>
        </div>
      )}
    </div>
  );
});

ChatHistory.displayName = 'ChatHistory';

ChatHistory.propTypes = {
  chat: object,
  conversation: object,
  loading: bool
};

export default ChatHistory;
