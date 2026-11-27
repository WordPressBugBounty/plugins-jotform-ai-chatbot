import React from 'react';
import DOMPurify from 'dompurify';
import { object, string } from 'prop-types';

import GmailIcon from '../../assets/svg/conversation-gmail.svg';
import { ALL_TEXTS } from '../../constants';
import { IconExclamationCircleFilled } from '../UI/Icon';

export const GMAIL_DRAFT_CREATED = 'DRAFT_EMAIL_CREATED';
export const GMAIL_DRAFT_SENT = 'DRAFT_EMAIL_SENT';

export const hasGmailBody = content => typeof content === 'string' && !!content.trim() && content.trim() !== '~';

const sanitizeEmailBody = content => (
  DOMPurify.sanitize(content.replace(/^\s*```html\s*|\s*```\s*$/gi, ''), {
    ALLOWED_TAGS: [
      'a', 'b', 'blockquote', 'br', 'code', 'div', 'em', 'h1', 'h2', 'h3', 'hr', 'i', 'img', 'li',
      'ol', 'p', 'pre', 's', 'span', 'strong', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul'
    ],
    ALLOWED_ATTR: ['href', 'title', 'src', 'alt', 'width', 'height', 'colspan', 'rowspan'],
    ALLOW_DATA_ATTR: false
  })
);

const draftCreationMessages = new Map([
  ['PROCESSING', ALL_TEXTS.GMAIL_CREATING_A_DRAFT],
  ['FAILED', ALL_TEXTS.GMAIL_DRAFT_CREATION_FAILED],
  ['SUPPRESSED', ALL_TEXTS.GMAIL_DRAFT_CREATION_SKIPPED]
]);

const getSentLabel = difference => {
  if (typeof difference !== 'number' && (typeof difference !== 'string' || !difference.trim())) {
    return ALL_TEXTS.GMAIL_EMAIL_SENT;
  }

  const changes = Number(difference);
  if (!Number.isFinite(changes) || changes < 0) return ALL_TEXTS.GMAIL_EMAIL_SENT;
  return changes > 0 ? ALL_TEXTS.GMAIL_EMAIL_REPLIED : ALL_TEXTS.GMAIL_SENT_WITHOUT_EDITS;
};

const GmailMessage = ({ message, agentName }) => {
  const { answer_type: answerType, props: messageProps, content } = message;
  const body = hasGmailBody(content) && (
    <div className='jaic-gmail-body' dangerouslySetInnerHTML={{ __html: sanitizeEmailBody(content) }} />
  );

  if (answerType === GMAIL_DRAFT_CREATED) {
    const sentDraft = Boolean(messageProps?.emailInboxSentHtml);
    const draftUnavailable = draftCreationMessages.get(messageProps?.emailInboxDraftStatus);
    const showUnsentDraft = !sentDraft && !draftUnavailable;
    const fromEmail = messageProps?.emailInboxMessageFromEmail;
    const messageId = messageProps?.emailInboxResponseMessageID;
    const draftURL = typeof fromEmail === 'string' && /^[^\s<>@/]+@[^\s<>@/]+$/.test(fromEmail) && messageId
      ? `https://mail.google.com/mail/u/${encodeURIComponent(fromEmail)}/#all/${encodeURIComponent(messageId)}`
      : null;

    return (
      <details className='jaic-gmail-draft' open={showUnsentDraft} data-unsent={showUnsentDraft || undefined}>
        <summary className='jaic-gmail-summary'>
          <span>{agentName} <strong>{draftUnavailable || ALL_TEXTS.GMAIL_CREATED_A_DRAFT}</strong></span>
        </summary>
        {showUnsentDraft && (
          <div className='jaic-gmail-warning'>
            <IconExclamationCircleFilled aria-hidden='true' />
            <span>{ALL_TEXTS.GMAIL_EMAIL_NOT_SENT}</span>
            {draftURL && (
              <a href={draftURL} target='_blank' rel='noreferrer'>
                <GmailIcon aria-hidden='true' />
                {ALL_TEXTS.GMAIL_OPEN_DRAFT}
              </a>
            )}
          </div>
        )}
        {body}
      </details>
    );
  }

  if (answerType === GMAIL_DRAFT_SENT) {
    return (
      <div className='jaic-gmail-reply'>
        <span className='jaic-gmail-status'>{getSentLabel(messageProps?.emailInboxDiffPercentageWithoutHtml)}</span>
        {body}
      </div>
    );
  }

  return body || null;
};

GmailMessage.propTypes = {
  message: object.isRequired,
  agentName: string
};

export default GmailMessage;
