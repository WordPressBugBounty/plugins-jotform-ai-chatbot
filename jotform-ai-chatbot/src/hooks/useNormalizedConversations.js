import { useMemo } from 'react';

import { ALL_TEXTS } from '../constants';

export const useNormalizedConversations = (conversations, chats) => useMemo(() => {
  if (!Array.isArray(conversations) || !chats || typeof chats !== 'object') {
    return [];
  }

  return conversations.map(convo => {
    const convoId = convo.id;
    const chatData = chats[convoId];

    if (!chatData || !Array.isArray(chatData.chatHistory)) {
      return { ...convo, lastMessage: null };
    }

    const lastUserMessage = [...chatData.chatHistory]
      .reverse()
      .find(message => message.type === 'USER');

    let lastMessage = typeof lastUserMessage?.content === 'string' ? lastUserMessage.content : null;
    if (!lastMessage && convo.answers?.chat_props?.answer?.platform === 'instagram') {
      if (lastUserMessage?.props?.storyUrl) lastMessage = ALL_TEXTS.INSTAGRAM_STORY;
      else if (lastUserMessage?.props?.postUrl) lastMessage = ALL_TEXTS.INSTAGRAM_POST;
    }
    return { ...convo, lastMessage };
  });
}, [conversations, chats]);
