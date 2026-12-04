import { STEPS } from '../../constants';
import { SETTINGS_TABS } from '../../constants/wizard';
import { isSettingsPage } from '../../utils';
import { generatePromiseActionType } from '../actionTypes';
import {
  DELETE_PLATFORM_AGENT, DISCONNECT_PLATFORM_AGENT, FETCH_USER, GET_PLATFORM_AGENT, LOGOUT_FROM_JOTFORM, USE_PLATFORM_AGENT
} from './commonActions';

// Internal action types (only used within this slice)
const SET_STEP = 'SET_STEP';
const SET_PROMPT = 'SET_PROMPT';
const SET_LIMIT_DIALOG_VISIBLE = 'SET_LIMIT_DIALOG_VISIBLE';
const SET_INITAL_LOADING = 'SET_INITAL_LOADING';
const SET_GET_PLATFORM_AGENT_ONCE = 'SET_GET_PLATFORM_AGENT_ONCE';
const SET_ACTIVE_SETTINGS_TAB = 'SET_ACTIVE_SETTINGS_TAB';

export const CHECK_AI_CHATBOT_LIMITS = generatePromiseActionType('CHECK_AI_CHATBOT_LIMITS');

// Initial state for UI-related state
export const uiInitialState = {
  step: STEPS.INITIAL,
  prompt: '',
  isUseAgentLoading: false,
  isInitialLoading: true,
  isLimitDialogVisible: false,
  tryGetPlatformAgentOnce: false,
  pendingTrainingConnection: null,
  trainingSetupError: null,
  errorMessage: '',
  activeSettingsTab: SETTINGS_TABS.GENERAL,
  showUnauthorizedUserError: false,
  platformAgentError: null
};

// UI slice reducer
export const uiReducer = (state = uiInitialState, action = {}) => {
  switch (action.type) {
    case SET_STEP:
      return { ...state, step: action.payload.step };

    case SET_PROMPT:
      return { ...state, prompt: action.payload.prompt };

    case SET_LIMIT_DIALOG_VISIBLE:
      return { ...state, isLimitDialogVisible: action.payload.isLimitDialogVisible };

    case SET_INITAL_LOADING:
      return { ...state, isInitialLoading: action.payload.isLoading };

    case SET_GET_PLATFORM_AGENT_ONCE:
      return { ...state, tryGetPlatformAgentOnce: action.payload.tryOnce };

    case GET_PLATFORM_AGENT.REQUEST:
      return { ...state, isInitialLoading: true };

    case GET_PLATFORM_AGENT.ERROR:
      const lookupError = action.payload.result;
      return {
        ...state,
        isInitialLoading: false,
        step: action.meta?.isSettingsPage ? STEPS.SETTINGS : state.step,
        platformAgentError: lookupError?.response?.status || lookupError?.data?.responseCode || 503
      };

    case USE_PLATFORM_AGENT.REQUEST:
      return { ...state, isUseAgentLoading: true, trainingSetupError: null };

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS:
      const {
        result: { content = undefined },
        step
      } = action.payload;

      if (content === false) {
        return {
          ...state,
          step: action.meta?.isSettingsPage ? STEPS.SETTINGS : STEPS.USECASE_SELECTION,
          isUseAgentLoading: false,
          isInitialLoading: false,
          pendingTrainingConnection: null,
          platformAgentError: null
        };
      }

      return {
        ...state,
        step: step || STEPS.AI_PERSONA,
        isLimitDialogVisible: false,
        isUseAgentLoading: false,
        isInitialLoading: false,
        pendingTrainingConnection: null,
        platformAgentError: null
      };

    case USE_PLATFORM_AGENT.ERROR:
      const { tryOnce = false, result, autoTraining } = action.payload;

      // for enterprise teams data user
      // todo: ideally responseCode should be 401
      const showUnauthorizedUserError = result?.data?.responseCode === 500 && result?.data?.content === 'Unauthorized Access';
      const pendingTrainingConnection = tryOnce && autoTraining && result?.trainingAgentId
        ? { autoTraining, agentId: result.trainingAgentId }
        : null;
      const trainingErrorType = result?.trainingValidationFailed ? 'validation' : 'connection';

      return {
        ...state,
        errorMessage: action.payload.result?.message,
        isUseAgentLoading: false,
        tryGetPlatformAgentOnce: autoTraining ? Boolean(pendingTrainingConnection) : tryOnce,
        trainingSetupError: autoTraining && !pendingTrainingConnection && !showUnauthorizedUserError
          ? trainingErrorType
          : null,
        pendingTrainingConnection,
        showUnauthorizedUserError
      };

    case FETCH_USER.ERROR:
      return { ...state, step: STEPS.INITIAL, isInitialLoading: false };

    case CHECK_AI_CHATBOT_LIMITS.REQUEST:
      return state;

    case CHECK_AI_CHATBOT_LIMITS.SUCCESS:
      if (typeof action.payload.result === 'boolean' && action.payload.result === true) {
        return { ...state, isLimitDialogVisible: true };
      }
      return state;

    case DELETE_PLATFORM_AGENT.SUCCESS:
    case DISCONNECT_PLATFORM_AGENT:
      return {
        ...state,
        step: STEPS.USECASE_SELECTION,
        prompt: '',
        platformAgentError: null,
        isInitialLoading: false,
        tryGetPlatformAgentOnce: false,
        pendingTrainingConnection: null,
        trainingSetupError: null,
        showUnauthorizedUserError: false
      };

    case SET_ACTIVE_SETTINGS_TAB:
      return {
        ...state,
        activeSettingsTab: action.payload.tab
      };

    case LOGOUT_FROM_JOTFORM.SUCCESS:
      return {
        ...state,
        step: STEPS.INITIAL,
        pendingTrainingConnection: null,
        trainingSetupError: null,
        platformAgentError: null
      };

    default:
      return state;
  }
};

// UI action creators
export const uiActionCreators = {
  disconnectPlatformAgent: () => ({ type: DISCONNECT_PLATFORM_AGENT }),
  setStep: (step, initialScreen) => ({
    type: SET_STEP,
    payload: { step, initialScreen }
  }),

  setPrompt: prompt => ({
    type: SET_PROMPT,
    payload: { prompt }
  }),

  setIsLimitDialogVisible: isLimitDialogVisible => ({
    type: SET_LIMIT_DIALOG_VISIBLE,
    payload: { isLimitDialogVisible }
  }),

  setInitialLoading: isLoading => ({
    type: SET_INITAL_LOADING,
    payload: { isLoading }
  }),

  setTryGetPlatformAgentOnce: tryOnce => ({
    type: SET_GET_PLATFORM_AGENT_ONCE,
    payload: { tryOnce }
  }),

  checkAIChatbotLimitsRequest: () => ({
    type: CHECK_AI_CHATBOT_LIMITS.REQUEST
  }),

  checkAIChatbotLimitsSuccess: result => ({
    type: CHECK_AI_CHATBOT_LIMITS.SUCCESS,
    payload: { result }
  }),

  checkAIChatbotLimitsError: error => ({
    type: CHECK_AI_CHATBOT_LIMITS.ERROR,
    payload: error
  }),

  // Platform agent actions that affect UI
  usePlatformAgentRequest: () => ({
    type: USE_PLATFORM_AGENT.REQUEST
  }),

  usePlatformAgentSuccess: result => ({
    type: USE_PLATFORM_AGENT.SUCCESS,
    payload: { result },
    meta: { isSettingsPage: isSettingsPage() }
  }),

  usePlatformAgentError: (result, { tryOnce, autoTraining } = {}) => ({
    type: USE_PLATFORM_AGENT.ERROR,
    payload: { result, tryOnce, autoTraining }
  }),

  getPlatformAgentRequest: () => ({
    type: GET_PLATFORM_AGENT.REQUEST
  }),

  getPlatformAgentSuccess: (result, step) => ({
    type: GET_PLATFORM_AGENT.SUCCESS,
    payload: { result, step },
    meta: { isSettingsPage: isSettingsPage() }
  }),

  getPlatformAgentError: (result) => ({
    type: GET_PLATFORM_AGENT.ERROR,
    payload: { result },
    meta: { isSettingsPage: isSettingsPage() }
  }),

  setActiveSettingsTab: (tab) => ({
    type: SET_ACTIVE_SETTINGS_TAB,
    payload: { tab }
  })
};
