import { interactWithPlatform } from '../../api';
import { DEVICES, VISIBILITY_TOGGLE } from '../../constants';
import { generatePromiseActionType } from '../actionTypes';
import { defineRequest, requestActions, watchRequests } from '../sagaRequest';
import { DELETE_PLATFORM_AGENT, DISCONNECT_PLATFORM_AGENT, GET_PLATFORM_SETTINGS } from './commonActions';

const SAVE_PLATFORM_AGENT_PAGES = generatePromiseActionType('SAVE_PLATFORM_AGENT_PAGES');
const SET_SELECTED_PAGES = 'SET_SELECTED_PAGES';
const SET_VISIBLE_DEVICE = 'SET_VISIBLE_DEVICE';

export const defaultSelectedPages = {
  showOn: [],
  hideOn: [],
  active: VISIBILITY_TOGGLE.SHOW_ON.value
};

export const visibilityInitialState = {
  selectedPages: defaultSelectedPages,
  visibleDevice: DEVICES[0].value,
  isSavePlatformAgentPagesLoading: false,
  isPageSaveDisabled: false,
  errorMessage: ''
};

export const visibilityReducer = (state = visibilityInitialState, action = {}) => {
  switch (action.type) {
    case GET_PLATFORM_SETTINGS.SUCCESS: {
      const { PLATFORM_CHATBOT_PAGES, PLATFORM_DEVICE } = action.payload.result.data;
      return { ...state, selectedPages: PLATFORM_CHATBOT_PAGES, visibleDevice: PLATFORM_DEVICE };
    }
    case DELETE_PLATFORM_AGENT.SUCCESS:
    case DISCONNECT_PLATFORM_AGENT:
      return { ...state, selectedPages: defaultSelectedPages };
    case SET_SELECTED_PAGES:
      return { ...state, selectedPages: action.payload.selectedPages };
    case SET_VISIBLE_DEVICE:
      return { ...state, visibleDevice: action.payload.visibleDevice };
    case SAVE_PLATFORM_AGENT_PAGES.REQUEST:
      return { ...state, isSavePlatformAgentPagesLoading: true };
    case SAVE_PLATFORM_AGENT_PAGES.SUCCESS:
      return { ...state, isSavePlatformAgentPagesLoading: false, isPageSaveDisabled: true };
    case SAVE_PLATFORM_AGENT_PAGES.ERROR:
      return { ...state, isSavePlatformAgentPagesLoading: false, errorMessage: action.payload.result?.message };
    default:
      return state;
  }
};

export const visibilityActionCreators = {
  setSelectedPages: selectedPages => ({ type: SET_SELECTED_PAGES, payload: { selectedPages } }),
  updateVisibleDevice: visibleDevice => ({ type: SET_VISIBLE_DEVICE, payload: { visibleDevice } }),
  savePlatformAgentPagesRequest: () => ({ type: SAVE_PLATFORM_AGENT_PAGES.REQUEST }),
  savePlatformAgentPagesSuccess: result => ({ type: SAVE_PLATFORM_AGENT_PAGES.SUCCESS, payload: { result } }),
  savePlatformAgentPagesError: result => ({ type: SAVE_PLATFORM_AGENT_PAGES.ERROR, payload: { result } })
};

const visibilityRequests = {
  savePlatformAgentPages: defineRequest('visibility/savePlatformAgentPages', (...args) => interactWithPlatform(...args), [
    visibilityActionCreators.savePlatformAgentPagesRequest,
    visibilityActionCreators.savePlatformAgentPagesSuccess,
    visibilityActionCreators.savePlatformAgentPagesError
  ])
};

export const visibilityEffects = requestActions(visibilityRequests);

export function* visibilitySaga() {
  yield* watchRequests(visibilityRequests);
}
