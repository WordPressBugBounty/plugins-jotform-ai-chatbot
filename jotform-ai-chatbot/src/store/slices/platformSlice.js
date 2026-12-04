import {
  call, put, select, takeEvery, takeLeading
} from 'redux-saga/effects';

import { interactWithPlatform, reinitializeRequestLayer } from '../../api';
import { initializePlatformLayer } from '../../api/platformLayerSingleton';
import { EU_PROVIDER_API_URL, EU_PROVIDER_URL } from '../../constants';
import {
  awaitFor, cleanParams, createEmbed, platformSettings as platformSettingsSingleton, removeStepFromQueryParams, toggleSettingsItems
} from '../../utils';
import { consumeLoginState, LOGIN_STATE_PARAM } from '../../utils/loginState';
import { generatePromiseActionType } from '../actionTypes';
import { defineRequest, requestActions, watchRequests } from '../sagaRequest';
import {
  DELETE_PLATFORM_AGENT, DISCONNECT_PLATFORM_AGENT, FETCH_USER, GET_PLATFORM_AGENT, GET_PLATFORM_SETTINGS, LOGOUT_FROM_JOTFORM, USE_PLATFORM_AGENT
} from './commonActions';
import { defaultSelectedPages } from './visibilitySlice';

// Internal action types (only used within this slice)
const PUBLISH_AGENT = generatePromiseActionType('PUBLISH_AGENT');
const SAVE_AUTO_TRAINING = generatePromiseActionType('SAVE_AUTO_TRAINING');
const SAVE_PROVIDER_API_KEY = generatePromiseActionType('SAVE_PROVIDER_API_KEY');

const BOOTSTRAP_PLATFORM = 'platform/BOOTSTRAP';
const SET_IS_PUBLISHED = 'SET_IS_PUBLISHED';
const SET_PLATFORM_SETTINGS = 'SET_PLATFORM_SETTINGS';
const UNAUTHORIZED_API_KEY = 'UNAUTHORIZED_API_KEY';

export const defaultAutoTrainingDraft = { enabled: true, scope: 'all', ids: [] };
const SET_AUTO_TRAINING_DRAFT = 'SET_AUTO_TRAINING_DRAFT';

// Initial state for platform domain
export const platformInitialState = {
  isPlatformSettingsLoading: true,
  isInitialPlatformSettingsReady: false,
  isPublishLoading: false,
  autoTrainingRequest: null,
  autoTrainingErrorAgentId: null,
  autoTrainingDraft: defaultAutoTrainingDraft,
  isDeletePlatformAgentLoading: false,
  platformSettings: { ...platformSettingsSingleton },
  isPublished: false,
  errorMessage: '',
  isLogoutLoading: false,
  isUnauthorizedApiKey: false // form users
};

// Platform slice reducer
export const platformReducer = (state = platformInitialState, action = {}) => {
  switch (action.type) {
    case GET_PLATFORM_SETTINGS.REQUEST:
      return { ...state, isPlatformSettingsLoading: true };

    case GET_PLATFORM_SETTINGS.SUCCESS:
      const data = action.payload.result?.data;
      return {
        ...state,
        platformSettings: { ...state.platformSettings, ...data },
        isPlatformSettingsLoading: false,
        isPublished: data.PLATFORM_CHATBOT_PUBLISHED
      };

    case GET_PLATFORM_SETTINGS.ERROR:
      return {
        ...state,
        platformSettings: { ...action.payload.result?.message },
        isPlatformSettingsLoading: false
      };

    case SET_PLATFORM_SETTINGS:
      return {
        ...state,
        platformSettings: action.payload.platformSettings,
        isInitialPlatformSettingsReady: true
      };

    case SET_AUTO_TRAINING_DRAFT:
      return { ...state, autoTrainingDraft: { ...state.autoTrainingDraft, ...action.payload } };

    case SAVE_AUTO_TRAINING.REQUEST:
      return { ...state, autoTrainingRequest: action.payload.request, autoTrainingErrorAgentId: null };

    case SAVE_AUTO_TRAINING.SUCCESS:
    case SAVE_AUTO_TRAINING.ERROR: {
      const { request, setting } = action.payload;
      if (state.autoTrainingRequest !== request) return state;

      const nextState = { ...state, autoTrainingRequest: null };
      if (state.platformSettings.PLATFORM_AGENT_ID !== request.agentId) return nextState;

      if (action.type === SAVE_AUTO_TRAINING.ERROR) {
        return { ...nextState, autoTrainingErrorAgentId: request.agentId };
      }
      return {
        ...nextState,
        platformSettings: { ...state.platformSettings, PLATFORM_AUTO_TRAINING: setting }
      };
    }

    case PUBLISH_AGENT.REQUEST:
      return {
        ...state,
        ...(['embed', 'unpublish'].includes(action.payload.key) && { isPublishLoading: true })
      };

    case PUBLISH_AGENT.SUCCESS:
      return {
        ...state,
        isPublishLoading: false,
        ...(['embed', 'unpublish'].includes(action.payload.key) && {
          isPublished: action.payload.key === 'embed'
        })
      };

    case PUBLISH_AGENT.ERROR:
      return {
        ...state,
        isPublishLoading: false,
        errorMessage: action.payload.result?.message
      };

    case DELETE_PLATFORM_AGENT.REQUEST:
      return { ...state, isDeletePlatformAgentLoading: true };

    case DELETE_PLATFORM_AGENT.SUCCESS:
    case DISCONNECT_PLATFORM_AGENT:
      return {
        ...state,
        isDeletePlatformAgentLoading: false,
        autoTrainingRequest: null,
        autoTrainingErrorAgentId: null,
        autoTrainingDraft: defaultAutoTrainingDraft,
        platformSettings: {
          ...state.platformSettings,
          PLATFORM_AUTO_TRAINING: null,
          PLATFORM_CHATBOT_PAGES: defaultSelectedPages,
          PLATFORM_CHATBOT_PUBLISHED: false,
          PLATFORM_AGENT_ID: '',
          PLATFORM_AGENT_DISCONNECTED: action.type === DISCONNECT_PLATFORM_AGENT
        },
        isPublished: false
      };

    case DELETE_PLATFORM_AGENT.ERROR:
      return { ...state, isDeletePlatformAgentLoading: false };

    case SAVE_PROVIDER_API_KEY.REQUEST:
      return state;

    case SAVE_PROVIDER_API_KEY.SUCCESS:
      return state;

    case SAVE_PROVIDER_API_KEY.ERROR:
      return { ...state, errorMessage: action.payload.result?.message };

    case SET_IS_PUBLISHED:
      return { ...state, isPublished: action.payload.isPublished };

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS:
      const {
        result: { agentID, savedAutoTraining }
      } = action.payload;

      if (agentID) {
        const currentTraining = state.platformSettings.PLATFORM_AUTO_TRAINING;
        return {
          ...state,
          autoTrainingDraft: defaultAutoTrainingDraft,
          platformSettings: {
            ...state.platformSettings,
            PLATFORM_AGENT_ID: agentID,
            PLATFORM_AGENT_DISCONNECTED: false,
            PLATFORM_AUTO_TRAINING: savedAutoTraining ?? (currentTraining?.agentId === agentID ? currentTraining : null)
          }
        };
      }
      return state;

    case LOGOUT_FROM_JOTFORM.REQUEST:
      return { ...state, isLogoutLoading: true };

    case LOGOUT_FROM_JOTFORM.SUCCESS:
      return {
        ...state,
        autoTrainingRequest: null,
        autoTrainingErrorAgentId: null,
        autoTrainingDraft: defaultAutoTrainingDraft,
        platformSettings: {
          ...state.platformSettings,
          PROVIDER_API_KEY: '',
          PLATFORM_AGENT_ID: '',
          PLATFORM_AGENT_DISCONNECTED: false,
          PLATFORM_AUTO_TRAINING: null
        },
        isLogoutLoading: false
      };

    case LOGOUT_FROM_JOTFORM.ERROR:
      return { ...state, isLogoutLoading: false };
    case UNAUTHORIZED_API_KEY:
      return { ...state, isUnauthorizedApiKey: action.payload.isUnauthorizedApiKey };

    default:
      return state;
  }
};

// Platform action creators
export const platformActionCreators = {
  bootstrapPlatform: fields => ({ type: BOOTSTRAP_PLATFORM, payload: fields }),

  getPlatformSettingsRequest: () => ({
    type: GET_PLATFORM_SETTINGS.REQUEST
  }),

  getPlatformSettingsSuccess: result => ({
    type: GET_PLATFORM_SETTINGS.SUCCESS,
    payload: { result }
  }),

  getPlatformSettingsError: result => ({
    type: GET_PLATFORM_SETTINGS.ERROR,
    payload: { result }
  }),

  setPlatformSettings: platformSettings => ({
    type: SET_PLATFORM_SETTINGS,
    payload: { platformSettings }
  }),

  setAutoTrainingDraft: changes => ({ type: SET_AUTO_TRAINING_DRAFT, payload: changes }),

  saveAutoTrainingRequest: request => ({
    type: SAVE_AUTO_TRAINING.REQUEST,
    payload: { request }
  }),

  saveAutoTrainingSuccess: (setting, request) => ({
    type: SAVE_AUTO_TRAINING.SUCCESS,
    payload: { setting, request }
  }),

  saveAutoTrainingError: (_, request) => ({
    type: SAVE_AUTO_TRAINING.ERROR,
    payload: { request }
  }),

  publishAgentRequest: (key) => ({
    type: PUBLISH_AGENT.REQUEST,
    payload: { key }
  }),

  publishAgentSuccess: (result, key) => ({
    type: PUBLISH_AGENT.SUCCESS,
    payload: { result, key }
  }),

  publishAgentError: result => ({
    type: PUBLISH_AGENT.ERROR,
    payload: { result }
  }),

  deletePlatformAgentRequest: () => ({
    type: DELETE_PLATFORM_AGENT.REQUEST
  }),

  deletePlatformAgentSuccess: result => ({
    type: DELETE_PLATFORM_AGENT.SUCCESS,
    payload: { result }
  }),

  deletePlatformAgentError: result => ({
    type: DELETE_PLATFORM_AGENT.ERROR,
    payload: { result }
  }),

  saveProviderApiKeyRequest: () => ({
    type: SAVE_PROVIDER_API_KEY.REQUEST
  }),

  saveProviderApiKeySuccess: result => ({
    type: SAVE_PROVIDER_API_KEY.SUCCESS,
    payload: { result }
  }),

  saveProviderApiKeyError: result => ({
    type: SAVE_PROVIDER_API_KEY.ERROR,
    payload: { result }
  }),

  setIsPublished: (isPublished) => ({
    type: SET_IS_PUBLISHED,
    payload: { isPublished }
  }),

  logoutFromJotformRequest: () => ({
    type: LOGOUT_FROM_JOTFORM.REQUEST
  }),

  logoutFromJotformSuccess: result => ({
    type: LOGOUT_FROM_JOTFORM.SUCCESS,
    payload: { result }
  }),

  logoutFromJotformError: result => ({
    type: LOGOUT_FROM_JOTFORM.ERROR,
    payload: { result }
  }),

  setUnauthorizedApiKey: (isUnauthorizedApiKey) => ({
    type: UNAUTHORIZED_API_KEY,
    payload: { isUnauthorizedApiKey }
  })
};

function* syncRequestLayer(action) {
  switch (action.type) {
    case GET_PLATFORM_SETTINGS.SUCCESS: {
      const { data } = action.payload.result;
      platformSettingsSingleton.PROVIDER_API_KEY = data.PROVIDER_API_KEY;
      platformSettingsSingleton.PROVIDER_API_URL = data.PROVIDER_API_URL;
      platformSettingsSingleton.PROVIDER_URL = data.PROVIDER_URL;
      platformSettingsSingleton.PLATFORM = data.PLATFORM;
      platformSettingsSingleton.PLATFORM_URL = data.PLATFORM_URL;
      platformSettingsSingleton.PLATFORM_DOMAIN = data.PLATFORM_DOMAIN;
      platformSettingsSingleton.PLATFORM_AGENT_ID = data.PLATFORM_AGENT_ID || '';
      platformSettingsSingleton.PLATFORM_AGENT_DISCONNECTED = data.PLATFORM_AGENT_DISCONNECTED || false;
      platformSettingsSingleton.PLATFORM_PAGES = data.PLATFORM_PAGES;
      platformSettingsSingleton.PLATFORM_CHATBOT_PAGES = data.PLATFORM_CHATBOT_PAGES;
      platformSettingsSingleton.PLATFORM_PAGE_CONTENTS = data.PLATFORM_PAGE_CONTENTS;
      platformSettingsSingleton.PLATFORM_PREVIEW_URL = data.PLATFORM_PREVIEW_URL;
      platformSettingsSingleton.PLATFORM_KNOWLEDGE_BASE = data.PLATFORM_KNOWLEDGE_BASE;
      platformSettingsSingleton.PLATFORM_AUTO_TRAINING = data.PLATFORM_AUTO_TRAINING ?? null;
      platformSettingsSingleton.PLATFORM_DEVICE = data.PLATFORM_DEVICE;
      platformSettingsSingleton.PLATFORM_CHATBOT_PUBLISHED = data.PLATFORM_CHATBOT_PUBLISHED;
      platformSettingsSingleton.PLATFORM_PLUGIN_VERSION = data.PLATFORM_PLUGIN_VERSION;
      platformSettingsSingleton.PLATFORM_WOOCOMMERCE_AVAILABLE = data.PLATFORM_WOOCOMMERCE_AVAILABLE;
      platformSettingsSingleton.PLATFORM_PERMALINK_STRUCTURE = data.PLATFORM_PERMALINK_STRUCTURE;
      reinitializeRequestLayer();

      break;
    }

    case SAVE_AUTO_TRAINING.SUCCESS:
      platformSettingsSingleton.PLATFORM_AUTO_TRAINING = yield select(state => state.platform.platformSettings.PLATFORM_AUTO_TRAINING);
      break;

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS: {
      const { chatbotEmbedSrc, agentID } = action.payload.result;
      if (chatbotEmbedSrc) platformSettingsSingleton.PROVIDER_CHATBOT_EMBED_SRC = chatbotEmbedSrc;
      if (agentID) {
        platformSettingsSingleton.PLATFORM_AGENT_ID = agentID;
        platformSettingsSingleton.PLATFORM_AGENT_DISCONNECTED = false;
      }
      break;
    }

    case DELETE_PLATFORM_AGENT.SUCCESS:
    case DISCONNECT_PLATFORM_AGENT:
      removeStepFromQueryParams();
      platformSettingsSingleton.PLATFORM_AUTO_TRAINING = null;
      platformSettingsSingleton.PLATFORM_CHATBOT_PAGES = defaultSelectedPages;
      platformSettingsSingleton.PLATFORM_CHATBOT_PUBLISHED = false;
      platformSettingsSingleton.PLATFORM_AGENT_ID = '';
      platformSettingsSingleton.PLATFORM_AGENT_DISCONNECTED = action.type === DISCONNECT_PLATFORM_AGENT;
      break;

    case LOGOUT_FROM_JOTFORM.SUCCESS:
      platformSettingsSingleton.PLATFORM_AUTO_TRAINING = null;
      platformSettingsSingleton.PROVIDER_API_KEY = '';
      platformSettingsSingleton.PLATFORM_AGENT_ID = '';
      platformSettingsSingleton.PLATFORM_AGENT_DISCONNECTED = false;
      break;

    case FETCH_USER.ERROR: {
      const data = action.payload.result?.data;
      if (data?.responseCode === 301 && data.location?.includes('eu-api')) {
        platformSettingsSingleton.PROVIDER_URL = EU_PROVIDER_URL;
        platformSettingsSingleton.PROVIDER_API_URL = EU_PROVIDER_API_URL;
        reinitializeRequestLayer();
      }
      break;
    }

    default:
      break;
  }
}

function* savePublishedEmbed(key = 'embed') {
  const {
    agent, customization, platform, theme
  } = yield select();
  const embedCode = createEmbed({
    agentId: agent.previewAgentId,
    chatbotDomain: platform.platformSettings.PROVIDER_URL,
    ...customization.customizations,
    ...theme.themeCustomizations
  });
  const data = {
    action: 'update',
    key,
    ...(['embed', 'preview'].includes(key) && { value: global.btoa(global.encodeURIComponent(embedCode)) })
  };
  return yield call(interactWithPlatform, data);
}

function* disconnectWebsiteAgent() {
  const result = yield call(interactWithPlatform, { action: 'disconnectAgent' });
  if (Number(result?.status) !== 200) throw new Error('Website connection was not cleared');
  yield put({ type: DISCONNECT_PLATFORM_AGENT });
}

async function updateAutoTraining(agentId, enabled, selection) {
  const response = await interactWithPlatform({
    action: 'updateAutoTraining',
    agentId,
    value: enabled ? '1' : '0',
    ...(selection && { scope: selection.scope, ids: JSON.stringify(selection.ids) })
  });
  const setting = response?.data?.PLATFORM_AUTO_TRAINING;
  if (setting?.agentId !== agentId || setting?.enabled !== enabled) {
    throw new Error('Auto-training preference was not saved');
  }
  return setting;
}

const platformRequests = {
  saveAutoTraining: defineRequest('platform/saveAutoTraining', updateAutoTraining, [
    platformActionCreators.saveAutoTrainingRequest,
    platformActionCreators.saveAutoTrainingSuccess,
    platformActionCreators.saveAutoTrainingError
  ], agentId => [{ agentId }]),
  loadPlatformSettings: defineRequest('platform/loadPlatformSettings', (...args) => interactWithPlatform(...args), [
    platformActionCreators.getPlatformSettingsRequest,
    platformActionCreators.getPlatformSettingsSuccess,
    platformActionCreators.getPlatformSettingsError
  ]),
  savePlatformSetting: defineRequest('platform/savePlatformSetting', (...args) => interactWithPlatform(...args), [
    platformActionCreators.saveProviderApiKeyRequest,
    platformActionCreators.saveProviderApiKeySuccess,
    platformActionCreators.saveProviderApiKeyError
  ]),
  deletePlatformAgent: defineRequest('platform/deletePlatformAgent', (...args) => interactWithPlatform(...args), [
    platformActionCreators.deletePlatformAgentRequest,
    platformActionCreators.deletePlatformAgentSuccess,
    platformActionCreators.deletePlatformAgentError
  ]),
  savePublishedEmbed: defineRequest('platform/savePublishedEmbed', savePublishedEmbed, [
    platformActionCreators.publishAgentRequest,
    platformActionCreators.publishAgentSuccess,
    platformActionCreators.publishAgentError
  ], (key = 'embed') => [key]),
  disconnectWebsiteAgent: defineRequest('platform/disconnectWebsiteAgent', disconnectWebsiteAgent),
  logoutFromJotform: defineRequest('platform/logoutFromJotform', (...args) => interactWithPlatform(...args), [
    platformActionCreators.logoutFromJotformRequest,
    platformActionCreators.logoutFromJotformSuccess,
    platformActionCreators.logoutFromJotformError
  ])
};

const oauthCallbackParams = ['code', 'domain', LOGIN_STATE_PARAM];

function* rejectOAuthCallback() {
  yield call(cleanParams, oauthCallbackParams);
  yield put(platformActionCreators.setUnauthorizedApiKey(true));
}

function* saveOAuthCredentials() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  if (!code) return;

  if (!consumeLoginState(params.get(LOGIN_STATE_PARAM)) || code === '0') {
    yield* rejectOAuthCallback();
    return;
  }

  let payload = { key: 'apiKey', value: code };
  try {
    if (code.includes('|')) throw new Error('Invalid API key');
    if (params.get('domain')) {
      const domain = new URL(params.get('domain'));
      if (domain.protocol !== 'https:' || domain.username || domain.password) throw new Error('Invalid domain');
      payload = { key: 'apiKey|enterpriseDomain', value: `${code}|${domain.hostname}` };
    }
  } catch {
    yield* rejectOAuthCallback();
    return;
  }

  yield call(platformRequests.savePlatformSetting.run, { action: 'update', ...payload });
  yield call(awaitFor, 1000);
  yield call(toggleSettingsItems, { action: 'show' });
  yield call(cleanParams, oauthCallbackParams);
}

function* bootstrapPlatform({ payload: fields }) {
  Object.assign(platformSettingsSingleton, fields);
  yield call(initializePlatformLayer, fields.PLATFORM_API_URL);
  yield put(platformActionCreators.setPlatformSettings({ ...platformSettingsSingleton }));
  yield call(saveOAuthCredentials);
  yield call(platformRequests.loadPlatformSettings.run, { action: 'createSettings' });
}

export const platformEffects = requestActions(platformRequests);

export function* platformSaga() {
  yield takeLeading(BOOTSTRAP_PLATFORM, bootstrapPlatform);
  yield takeEvery([
    GET_PLATFORM_SETTINGS.SUCCESS,
    SAVE_AUTO_TRAINING.SUCCESS,
    USE_PLATFORM_AGENT.SUCCESS,
    GET_PLATFORM_AGENT.SUCCESS,
    DELETE_PLATFORM_AGENT.SUCCESS,
    DISCONNECT_PLATFORM_AGENT,
    LOGOUT_FROM_JOTFORM.SUCCESS,
    FETCH_USER.ERROR
  ], syncRequestLayer);
  yield* watchRequests(platformRequests);
}
