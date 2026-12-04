import { takeEvery } from 'redux-saga/effects';

import {
  apiUsePlatformAgent, getAIAgentsLimitExceeded, getPlatformAgent, interactWithPlatform, saveAgentId, updateAgent, updateAgentProperty
} from '../../api';
import { generatePromiseActionType } from '../actionTypes';
import { defineRequest, requestActions, watchRequests } from '../sagaRequest';
import {
  DELETE_PLATFORM_AGENT, DISCONNECT_PLATFORM_AGENT, GET_PLATFORM_AGENT, LOGOUT_FROM_JOTFORM, SET_LANGUAGE, USE_PLATFORM_AGENT
} from './commonActions';
import { CHECK_AI_CHATBOT_LIMITS, uiActionCreators } from './uiSlice';

// Internal action types (only used within this slice)
const SET_AGENT_NAME = 'SET_AGENT_NAME';
const SET_AGENT_NAME_DRAFT = 'SET_AGENT_NAME_DRAFT';
const SET_AGENT_ROLE = 'SET_AGENT_ROLE';
const SET_AGENT_ROLE_DRAFT = 'SET_AGENT_ROLE_DRAFT';
const SET_TONE_OF_VOICE = 'SET_TONE_OF_VOICE';
const SET_AGENT_CHATTINESS = 'SET_AGENT_CHATTINESS';
const SET_PERSONA = 'SET_PERSONA';

const UPDATE_AGENT = generatePromiseActionType('UPDATE_AGENT');
const UPDATE_AGENT_PROPERTY = generatePromiseActionType('UPDATE_AGENT_PROPERTY');

// Initial state for agent domain
export const agentInitialState = {
  agentName: '',
  agentNameDraft: null,
  agentRole: '',
  agentRoleDraft: null,
  agentChattiness: '1',
  agentLanguage: 'en',
  agentToneOfVoice: '',
  persona: '',
  previewAgentId: null,
  activeViewId: null,
  isAgentPropertyLoading: false
};

// Agent slice reducer
export const agentReducer = (state = agentInitialState, action = {}) => {
  switch (action.type) {
    case SET_AGENT_NAME:
      if (action.payload.agentId !== state.previewAgentId || action.payload.agentName !== state.agentNameDraft) return state;
      return { ...state, agentName: action.payload.agentName, agentNameDraft: null };

    case SET_AGENT_NAME_DRAFT:
      return { ...state, agentNameDraft: action.payload.agentNameDraft };

    case SET_AGENT_ROLE:
      if (action.payload.agentId !== state.previewAgentId) return state;
      return { ...state, agentRole: action.payload.agentRole };

    case SET_AGENT_ROLE_DRAFT:
      return { ...state, agentRoleDraft: action.payload.agentRoleDraft };

    case SET_AGENT_CHATTINESS:
      return { ...state, agentChattiness: action.payload.agentChattiness };

    case SET_LANGUAGE:
      return { ...state, agentLanguage: action.payload.language };

    case SET_TONE_OF_VOICE:
      return { ...state, agentToneOfVoice: action.payload.toneOfVoice };

    case SET_PERSONA:
      if (action.payload.agentId !== state.previewAgentId) return state;
      return { ...state, persona: action.payload.persona };

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS:
      const {
        result: {
          content = undefined,
          agentID = '',
          agentProperties = {},
          agentName,
          activeViewId = ''
        }
      } = action.payload;

      if (content === false) {
        return state; // No agent data to update
      }

      return {
        ...state,
        previewAgentId: agentID,
        activeViewId,
        agentName,
        agentNameDraft: null,
        agentRole: agentProperties.role,
        agentRoleDraft: null,
        agentChattiness: agentProperties.chattiness,
        agentLanguage: agentProperties.language,
        agentToneOfVoice: agentProperties.tone,
        persona: agentProperties.persona
      };

    case UPDATE_AGENT_PROPERTY.REQUEST:
      return { ...state, isAgentPropertyLoading: true };

    case UPDATE_AGENT_PROPERTY.SUCCESS:
      return {
        ...state,
        agentName: action.payload.additionalPayload?.isAvatar && action.payload.additionalPayload?.agentName ? action.payload.additionalPayload.agentName : state.agentName,
        isAgentPropertyLoading: false
      };

    case UPDATE_AGENT_PROPERTY.ERROR:
      return { ...state, isAgentPropertyLoading: false };

    case UPDATE_AGENT.REQUEST:
    case UPDATE_AGENT.SUCCESS:
    case UPDATE_AGENT.ERROR:
      // These don't modify state but are handled for completeness
      return state;

    case DELETE_PLATFORM_AGENT.SUCCESS:
    case DISCONNECT_PLATFORM_AGENT:
    case LOGOUT_FROM_JOTFORM.SUCCESS:
      return {
        ...state,
        ...agentInitialState
      };

    default:
      return state;
  }
};

// Agent action creators
export const agentActionCreators = {
  setAgentName: (agentName, agentId) => ({
    type: SET_AGENT_NAME,
    payload: { agentName, agentId }
  }),

  setAgentNameDraft: agentNameDraft => ({
    type: SET_AGENT_NAME_DRAFT,
    payload: { agentNameDraft }
  }),

  setAgentRole: (agentRole, agentId) => ({
    type: SET_AGENT_ROLE,
    payload: { agentRole, agentId }
  }),

  setAgentRoleDraft: agentRoleDraft => ({
    type: SET_AGENT_ROLE_DRAFT,
    payload: { agentRoleDraft }
  }),

  setAgentChattiness: agentChattiness => ({
    type: SET_AGENT_CHATTINESS,
    payload: { agentChattiness }
  }),

  setAgentLanguage: language => ({
    type: SET_LANGUAGE,
    payload: { language }
  }),

  setAgentToneOfVoice: toneOfVoice => ({
    type: SET_TONE_OF_VOICE,
    payload: { toneOfVoice }
  }),

  setPersona: (persona, agentId) => ({
    type: SET_PERSONA,
    payload: { persona, agentId }
  }),

  updateAgentRequest: () => ({
    type: UPDATE_AGENT.REQUEST
  }),

  updateAgentSuccess: result => ({
    type: UPDATE_AGENT.SUCCESS,
    payload: { result }
  }),

  updateAgentError: result => ({
    type: UPDATE_AGENT.ERROR,
    payload: { result }
  }),

  updateAgentPropertyRequest: () => ({
    type: UPDATE_AGENT_PROPERTY.REQUEST
  }),

  updateAgentPropertySuccess: (result, additionalPayload) => ({
    type: UPDATE_AGENT_PROPERTY.SUCCESS,
    payload: { result, additionalPayload }
  }),

  updateAgentPropertyError: result => ({
    type: UPDATE_AGENT_PROPERTY.ERROR,
    payload: { result }
  })
};

const saveTrainingConnection = async (result, autoTraining) => {
  if (!autoTraining || !result?.agentID) return result;

  try {
    const { data } = await saveAgentId(result.agentID, autoTraining);
    const savedAutoTraining = data?.PLATFORM_AUTO_TRAINING;
    if (savedAutoTraining?.agentId !== result.agentID || savedAutoTraining.enabled !== autoTraining.enabled
      || savedAutoTraining.scope !== autoTraining.scope) {
      throw new Error('Automatic training setting was not saved');
    }
    return { ...result, savedAutoTraining };
  } catch (error) {
    throw Object.assign(new Error('Unable to save the chatbot connection', { cause: error }), {
      trainingAgentId: result.agentID
    });
  }
};

const usePlatformAgent = async (data, apiKey, { autoTraining } = {}) => {
  if (!autoTraining) return apiUsePlatformAgent(data, apiKey);

  let validatedTraining;
  try {
    const response = await interactWithPlatform({
      action: 'validateAutoTraining',
      autoTraining: JSON.stringify(autoTraining)
    });
    validatedTraining = response?.data?.autoTraining;
    if (!validatedTraining) throw new Error('Automatic training setting was not validated');
  } catch (error) {
    throw Object.assign(new Error('Unable to validate automatic training', { cause: error }), {
      trainingValidationFailed: true
    });
  }

  // WordPress cron rechecks the selected public URLs before each crawl.
  const result = await apiUsePlatformAgent({ ...data, pageContents: { pages: [] }, knowledgeBase: [] }, apiKey);
  if (!result?.agentID) throw new Error('Chatbot connection was not returned');
  return saveTrainingConnection(result, validatedTraining);
};

const readPlatformAgent = async (data, apiKey, shouldSkipFetch, _step, autoTraining) => {
  if (shouldSkipFetch) return { content: false };
  const result = await getPlatformAgent(data, apiKey);
  // Older servers report a missing connection as a successful false response.
  if (data.agentID && (result === false || result?.content === false)) {
    throw Object.assign(new Error('Connected agent unavailable'), { response: { status: 404 } });
  }
  if (autoTraining && result?.agentID !== data.agentID) {
    throw new Error('Chatbot connection does not match the training preference');
  }
  return saveTrainingConnection(result, autoTraining);
};

const agentRequests = {
  saveAgentIdentity: defineRequest('agent/saveAgentIdentity', (...args) => updateAgent(...args), [
    agentActionCreators.updateAgentRequest,
    agentActionCreators.updateAgentSuccess,
    agentActionCreators.updateAgentError
  ]),
  saveAgentProperty: defineRequest('agent/saveAgentProperty', (...args) => updateAgentProperty(...args), [
    agentActionCreators.updateAgentPropertyRequest,
    agentActionCreators.updateAgentPropertySuccess,
    agentActionCreators.updateAgentPropertyError
  ]),
  checkChatbotLimits: defineRequest('agent/checkChatbotLimits', (...args) => getAIAgentsLimitExceeded(...args), [
    uiActionCreators.checkAIChatbotLimitsRequest,
    uiActionCreators.checkAIChatbotLimitsSuccess,
    uiActionCreators.checkAIChatbotLimitsError
  ]),
  connectPlatformAgent: defineRequest('agent/connectPlatformAgent', usePlatformAgent, [
    uiActionCreators.usePlatformAgentRequest,
    uiActionCreators.usePlatformAgentSuccess,
    uiActionCreators.usePlatformAgentError
  ], (_, __, options) => [options]),
  loadPlatformAgent: defineRequest('agent/loadPlatformAgent', readPlatformAgent, [
    uiActionCreators.getPlatformAgentRequest,
    uiActionCreators.getPlatformAgentSuccess,
    uiActionCreators.getPlatformAgentError
  ], (_, __, ___, step) => [step])
};

export const agentEffects = requestActions(agentRequests);

export function* agentSaga() {
  yield takeEvery(CHECK_AI_CHATBOT_LIMITS.ERROR, ({ payload }) => console.error('chatbot limits fetch error', payload));
  yield* watchRequests(agentRequests);
}
