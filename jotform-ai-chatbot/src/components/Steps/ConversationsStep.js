import React, {
  useCallback, useEffect, useMemo, useRef, useState
} from 'react';

import { saveInstallment } from '../../api';
import { ALL_TEXTS, DYNAMIC_TEXTS } from '../../constants';
import { useInfiniteScroll, useWizard } from '../../hooks';
import { ACTION_CREATORS } from '../../store';
import { awaitFor, toCamelCase } from '../../utils';
import { ChatHistory, Conversations } from '../Conversations';
import { getConversationDetails } from '../Conversations/conversationDetails';
import { IconExclamationCircleFilled } from '../UI/Icon';

const ConversationsStep = () => {
  const {
    dispatch, state
  } = useWizard();

  const {
    step,
    previewAgentId,
    activeViewId,
    platformSettings: { PROVIDER_URL, PROVIDER_API_KEY },
    conversations,
    chats,
    allAgents: { items: existingAgents }
  } = state;

  const CONVERSATIONS_LIMIT = 10;

  const { items: chatItems } = chats;
  const {
    items: conversationItems, archivedItems: archivedConversationItems, loading, lastUUID, allConversationsFetched
  } = conversations;

  const containerRef = useRef(null);
  const historyRef = useRef(null);
  const focusHistoryOnSelection = useRef(false);

  const [currentConversationId, setCurrentConversationId] = useState('');

  useEffect(() => {
    const triggerDelayedConversationsLoading = async () => {
      if (!loading) return;
      await awaitFor(1500);
      dispatch(ACTION_CREATORS.setFetchConversationsLoading(false));
    };
    triggerDelayedConversationsLoading();
  }, [conversationItems]);

  useEffect(() => {
    saveInstallment(`${toCamelCase(step)}Page`);
  }, []);

  useEffect(() => {
    setCurrentConversationId(currentId => (
      conversationItems.some(item => item.id === currentId) ? currentId : conversationItems[0]?.id ?? ''
    ));
  }, [conversationItems]);

  // fetch conversations
  const getConversations = useCallback(() => {
    const data = { conversationsLimit: CONVERSATIONS_LIMIT, lastUUID };
    dispatch(ACTION_CREATORS.loadConversations(previewAgentId, activeViewId, data, PROVIDER_API_KEY));
  }, [previewAgentId, lastUUID]);

  // initial fetch
  useEffect(() => {
    if (allConversationsFetched) return;
    getConversations();
  }, []);

  // infinite scroll
  useInfiniteScroll(containerRef, {
    loading,
    hasMore: !allConversationsFetched,
    onLoadMore: getConversations
  });

  useEffect(() => {
    const getChats = () => {
      if (!conversationItems.length || allConversationsFetched) return;
      const lastGroup = conversationItems.slice(conversationItems.length > CONVERSATIONS_LIMIT ? conversationItems.length - CONVERSATIONS_LIMIT : 0);
      const conversationIds = lastGroup.map(conv => conv.id);
      dispatch(ACTION_CREATORS.loadChats(previewAgentId, activeViewId, conversationIds, PROVIDER_API_KEY));
    };
    getChats();
  }, [conversationItems]);

  useEffect(() => {
    const history = historyRef.current;
    if (!history) return;
    history.scrollTop = 0;
    if (focusHistoryOnSelection.current) {
      focusHistoryOnSelection.current = false;
      history.focus();
    }
  }, [currentConversationId]);

  const handleConversationClick = (id, fromKeyboard) => {
    if (id === currentConversationId) {
      if (fromKeyboard) historyRef.current?.focus();
      return;
    }
    focusHistoryOnSelection.current = fromKeyboard;
    setCurrentConversationId(id);
  };

  const currentConversation = conversationItems.find(item => item.id === currentConversationId);
  const currentChat = chatItems[currentConversationId];
  const { name: currentChatName } = getConversationDetails(currentConversation);

  const handleSeeConversationClick = () => saveInstallment('seeConversationOnJotformButton');

  const conversationCount = useMemo(() => {
    const agent = existingAgents.find(item => item.uuid === previewAgentId);
    const total = agent?.totalConversationCount ?? 0;
    const archivedCount = Array.isArray(archivedConversationItems) ? archivedConversationItems.length : 0;
    const count = total - archivedCount;
    return count > 0 ? count : '0';
  }, [existingAgents, previewAgentId, archivedConversationItems]);

  return (
    <div className='jfpContent-wrapper--conversations'>
      <div className='jfpContent-wrapper--conversations-users'>
        <div className='jfpContent-wrapper--conversations-users-title'>
          <h2 className='jfpContent-wrapper--conversations-users-title-content'>{ALL_TEXTS.CONVERSATIONS}</h2>
          <span className='jfpContent-wrapper--conversations-users-title-counter' role='status' aria-atomic='true'>
            {DYNAMIC_TEXTS.SHOWING_OF_CONVERSATIONS(conversationItems.length, conversationCount)}
          </span>
        </div>
        <Conversations
          ref={containerRef}
          chats={chatItems}
          conversations={conversationItems}
          currentConversationId={currentConversationId}
          onConversationClick={handleConversationClick}
          loading={loading}
        />
        {(!conversationItems.length && !loading)
          && (
            <div className='jfpContent-wrapper--conversations-users-empty'>
              <IconExclamationCircleFilled />
              <span>{ALL_TEXTS.CONVERSATIONS_WILL_BE_LISTED_HERE}</span>
            </div>
          )}
      </div>
      <div className='jfpContent-wrapper--conversations-chats'>
        <div className='jfpContent-wrapper--conversations-chats-title'>
          {!!conversationItems.length
            && (
              <>
                <h2 className='jfpContent-wrapper--conversations-chats-title-username'>{currentChatName}</h2>
                <div className='jfpContent-wrapper--conversations-chats-title-right'>
                  <a
                    target='_blank'
                    rel='noreferrer'
                    href={`${PROVIDER_URL}/conversations/${activeViewId}`}
                    className='jfpContent-wrapper--conversations-chats-title-right-see-link'
                    onClick={handleSeeConversationClick}
                  >
                    {ALL_TEXTS.SEE_CONVERSATIONS_ON_JOTFORM}
                  </a>
                </div>
              </>
            )}
        </div>
        <ChatHistory ref={historyRef} chat={currentChat} conversation={currentConversation} loading={chats.loading && !currentChat} />
      </div>
    </div>

  );
};

export default ConversationsStep;
