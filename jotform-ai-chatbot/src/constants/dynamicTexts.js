import { createInterpolateElement } from '@wordpress/element';

const { _n = f => f, sprintf = f => f } = window.wp?.i18n || {};

export const DYNAMIC_TEXTS = {
  KNOWLEDGE_SOURCE_COUNT: {
    TEXT: count => sprintf(_n('%d entry', '%d entries', count, 'jotform-ai-chatbot'), count),
    DOCUMENT: count => sprintf(_n('%d file', '%d files', count, 'jotform-ai-chatbot'), count),
    URL: count => sprintf(_n('%d link', '%d links', count, 'jotform-ai-chatbot'), count),
    QA: count => sprintf(_n('%d answer', '%d answers', count, 'jotform-ai-chatbot'), count)
  },
  KNOWLEDGE_SUBPAGES: count => sprintf(_n('%d subpage', '%d subpages', count, 'jotform-ai-chatbot'), count),
  UNANSWERED_QUESTIONS: count => sprintf(_n('%d unanswered question', '%d unanswered questions', count, 'jotform-ai-chatbot'), count),
  MATERIAL_CHARACTER_COUNT: count => sprintf(_n('%d character', '%d characters', count, 'jotform-ai-chatbot'), count),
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
