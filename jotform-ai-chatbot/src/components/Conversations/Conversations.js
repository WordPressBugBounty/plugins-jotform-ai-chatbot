import React, { forwardRef } from 'react';
import cx from 'classnames';
import DOMPurify from 'dompurify';
import {
  arrayOf, bool, func, object, string
} from 'prop-types';

import { ALL_TEXTS } from '../../constants';
import { useNormalizedConversations } from '../../hooks';
import { getElapsedTime } from '../../utils';
import ConversationAvatar from './ConversationAvatar';
import { getConversationDetails } from './conversationDetails';

const channelNames = { gmail: 'Gmail', instagram: 'Instagram' };

const getPlainText = value => DOMPurify.sanitize(value || '', {
  ALLOWED_TAGS: [],
  RETURN_DOM_FRAGMENT: true
}).textContent.replace(/\s+/g, ' ').trim();

const Conversations = forwardRef(({
  conversations, chats, currentConversationId, loading, onConversationClick
}, ref) => {
  const normalizedConversations = useNormalizedConversations(conversations, chats);

  return (
    <div ref={ref} className='jfpContent-wrapper--conversations-users-wrapper' role='region' aria-label={ALL_TEXTS.CONVERSATIONS} aria-busy={loading}>
      {normalizedConversations.map(conversation => {
        const { id, lastMessage, updated_at: updatedAt } = conversation;
        const {
          name, avatarURL, platform, subject
        } = getConversationDetails(conversation);
        const preview = subject || (platform === 'gmail' ? getPlainText(lastMessage) : lastMessage);
        const initialName = platform === 'gmail' && name !== ALL_TEXTS.ANONYMOUS ? name : undefined;

        return (
          <button
            key={id}
            type='button'
            onClick={event => onConversationClick(id, event.detail === 0)}
            aria-current={currentConversationId === id ? 'true' : undefined}
            className={cx('jfpContent-wrapper--conversations-users-btn', {
              isActive: currentConversationId === id
            })}
          >
            <div className='jfpContent-wrapper--conversations-users-btn-img'>
              <ConversationAvatar src={avatarURL} alt='' name={initialName} platform={platform} />
            </div>
            <div className='jfpContent-wrapper--conversations-users-btn-name-cont'>
              <span className='jfpContent-wrapper--conversations-users-btn-name'>{name}</span>
              {channelNames[platform] && (
                <>
                  {' '}
                  <span className='sr-only'>{channelNames[platform]}</span>
                </>
              )}
              <p className='jfpContent-wrapper--conversations-users-btn-message'>
                {preview || '—'}
              </p>
            </div>
            <div className='jfpContent-wrapper--conversations-users-btn-date'>{getElapsedTime(updatedAt)}</div>
          </button>
        );
      })}
      {loading && (
        <div className='jfpContent-wrapper--conversations-users-loader'>
          <div className='create-page-loading--spinner xsmall' />
        </div>
      )}
    </div>
  );
});

Conversations.displayName = 'Conversations';

Conversations.propTypes = {
  conversations: arrayOf(object),
  chats: object,
  currentConversationId: string,
  loading: bool,
  onConversationClick: func
};

export default Conversations;
