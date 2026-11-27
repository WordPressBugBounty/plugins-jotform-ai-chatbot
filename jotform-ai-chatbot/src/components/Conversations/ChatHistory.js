import React from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { object } from 'prop-types';

import '../../styles/conversation-channels.scss';

import ConversationEmpty from '../../assets/svg/conversation-empty.svg';
import { ALL_TEXTS, THEME_CUSTOMIZATION_KEYS } from '../../constants';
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

const ChatHistory = ({ chat, conversation }) => {
  const { state } = useWizard();
  const {
    themeCustomizations, agentName, previewAgentId, platformSettings = {}
  } = state;
  const { platform, name } = getConversationDetails(conversation);
  const isGmail = platform === 'gmail';
  const messages = Array.isArray(chat?.chatHistory) ? chat.chatHistory : [];
  const agentAvatarStyle = {
    background: `linear-gradient(180deg, ${themeCustomizations[THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR]} 0%, ${themeCustomizations[THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR]} 100%)`
  };

  return (
    <div className='jfpContent-wrapper--conversations-chats-wrapper'>
      {messages.map(msg => {
        const isDraftEmail = isGmail && msg.answer_type === GMAIL_DRAFT_CREATED;
        const isSentEmail = isGmail && msg.answer_type === GMAIL_DRAFT_SENT;
        if (isGmail && !isDraftEmail && !isSentEmail && !hasGmailBody(msg.content)) return null;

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
          <div
            key={msg.uuid}
            className={`jfpContent-wrapper--conversations-chats-box ${isUser ? 'user' : 'agent'}`}
          >
            <div className='jfpContent-wrapper--conversations-chats-message-container'>
              <div className='jfpContent-wrapper--conversations-chats-avatar'>
                <ConversationAvatar
                  src={showAvatar ? msg.avatar_url : undefined}
                  alt='avatar'
                  name={isGmail && avatarName !== ALL_TEXTS.ANONYMOUS ? avatarName : undefined}
                  style={isUser ? undefined : agentAvatarStyle}
                />
              </div>
              <div className='jfpContent-wrapper--conversations-chats-message-wrapper'>
                <span className='jfpContent-wrapper--conversations-chats-time'>{time}</span>
                <div className='jfpContent-wrapper--conversations-chats-message'>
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
          </div>
        );
      })}
      {!chat && (
        <div className='jfpContent-wrapper--conversations-chats-noresult'>
          <ConversationEmpty className='jfpContent-wrapper--conversations-chats-noresult-icon' />
          <h3 className='jfpContent-wrapper--conversations-chats-noresult-title'>{ALL_TEXTS.YOU_DONT_HAVE_ANY_CONVERSATIONS}</h3>
          <p className='jfpContent-wrapper--conversations-chats-noresult-desc'>{ALL_TEXTS.CONVERSATIONS_WILL_BE_LISTED_HERE}</p>
        </div>
      )}
    </div>
  );
};

ChatHistory.propTypes = {
  chat: object,
  conversation: object
};

export default ChatHistory;
