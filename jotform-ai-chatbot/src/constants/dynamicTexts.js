import { createInterpolateElement } from '@wordpress/element';

const { __ = f => f, _n = f => f, sprintf = f => f } = window.wp?.i18n || {};

export const DYNAMIC_TEXTS = {
  OPEN_COLOR_PICKER_FOR: label => sprintf(__('Open color picker for %s', 'jotform-ai-chatbot'), label),
  PROMPT_SUGGESTION_COUNT: count => sprintf(_n('%d prompt suggestion available', '%d prompt suggestions available', count, 'jotform-ai-chatbot'), count),
  CHAT_GUIDELINE_NUMBER: number => sprintf(__('Chat guideline %d', 'jotform-ai-chatbot'), number),
  REMOVE_CHAT_GUIDELINE: number => sprintf(__('Remove chat guideline %d', 'jotform-ai-chatbot'), number),
  KNOWLEDGE_SOURCE_COUNT: {
    TEXT: count => sprintf(_n('%d entry', '%d entries', count, 'jotform-ai-chatbot'), count),
    DOCUMENT: count => sprintf(_n('%d file', '%d files', count, 'jotform-ai-chatbot'), count),
    URL: count => sprintf(_n('%d link', '%d links', count, 'jotform-ai-chatbot'), count),
    QA: count => sprintf(_n('%d answer', '%d answers', count, 'jotform-ai-chatbot'), count)
  },
  KNOWLEDGE_SUBPAGES: count => sprintf(_n('%d subpage', '%d subpages', count, 'jotform-ai-chatbot'), count),
  UNANSWERED_QUESTIONS: count => sprintf(_n('%d unanswered question', '%d unanswered questions', count, 'jotform-ai-chatbot'), count),
  REMOVE_FILE: name => sprintf(__('Remove file: %s', 'jotform-ai-chatbot'), name),
  REMOVE_VISIBILITY_RULE: name => sprintf(__('Remove visibility rule: %s', 'jotform-ai-chatbot'), name),
  VISIBILITY_RULE_COUNT: count => sprintf(_n('%d visibility rule', '%d visibility rules', count, 'jotform-ai-chatbot'), count),
  TRAINING_SELECTED_COUNT: count => sprintf(_n('%d item selected', '%d items selected', count, 'jotform-ai-chatbot'), count),
  TRAINING_PAGE_NUMBER: page => sprintf(__('Page %d', 'jotform-ai-chatbot'), page),
  TRAINING_RANGE: (first, last, total) => sprintf(__('Showing %1$d–%2$d of %3$d', 'jotform-ai-chatbot'), first, last, total),
  KNOWLEDGE_RESULT_COUNT: count => sprintf(_n('%d result', '%d results', count, 'jotform-ai-chatbot'), count),
  MATERIAL_CHARACTER_COUNT: count => sprintf(_n('%d character', '%d characters', count, 'jotform-ai-chatbot'), count),
  CONVERSATION_MESSAGES_WITH: name => sprintf(__('Messages with %s', 'jotform-ai-chatbot'), name),
  MESSAGE_FROM: name => sprintf(__('Message from %s', 'jotform-ai-chatbot'), name),
  SHOWING_OF_CONVERSATIONS: (shownCount, totalCount) => {
    const template = _n(
      'Showing <shown>%1$s</shown> of <total>%2$s</total> conversation',
      'Showing <shown>%1$s</shown> of <total>%2$s</total> conversations',
      totalCount,
      'jotform-ai-chatbot'
    );

    const textWithTags = sprintf(template, shownCount, totalCount);

    return createInterpolateElement(textWithTags, {
      shown: <span className='jf-shown-count' />,
      total: <span className='jf-total-count' />
    });
  }
};
