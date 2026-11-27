import { updateAgentProperty } from '../../api';
import { THEME_CUSTOMIZATION_KEYS } from '../../constants';
import { generatePromiseActionType } from '../actionTypes';
import { defineRequest, requestActions, watchRequests } from '../sagaRequest';
import { GET_PLATFORM_AGENT, USE_PLATFORM_AGENT } from './commonActions';

// Internal action types (only used within this slice)
const UPDATE_THEME = generatePromiseActionType('UPDATE_THEME');
const PREVIEW_THEME = 'PREVIEW_THEME';
const UPDATE_THEME_PROPERTY = generatePromiseActionType('UPDATE_THEME_PROPERTY');

// Initial state for theme and customizations domain
export const themeInitialState = {
  themeName: null,
  themePreview: {},
  themeCustomizations: {
    [THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR]: '',
    [THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR]: '',
    [THEME_CUSTOMIZATION_KEYS.CHAT_BG_COLOR]: '',
    [THEME_CUSTOMIZATION_KEYS.FONT_FAMILY]: '',
    [THEME_CUSTOMIZATION_KEYS.FONT_COLOR]: '',
    [THEME_CUSTOMIZATION_KEYS.BUTTON_BG_COLOR]: '',
    [THEME_CUSTOMIZATION_KEYS.BUTTON_ICON_BG_COLOR]: ''
  }
};

// Theme slice reducer
export const themeReducer = (state = themeInitialState, action = {}) => {
  switch (action.type) {
    case PREVIEW_THEME:
      return { ...state, themePreview: { ...state.themePreview, ...action.payload } };

    case UPDATE_THEME.REQUEST:
    case UPDATE_THEME.ERROR:
      return state;

    case UPDATE_THEME.SUCCESS:
      const newCustomizations = action.payload.result.reduce((currentCust, { props: { prop, value } = {} }) => {
        if (!prop) return currentCust;
        if (['activeTheme', 'inputBackground', 'pageBackgroundEnd', 'pageBackgroundStart'].includes(prop)) {
          return currentCust;
        }
        return { ...currentCust, [prop]: value };
      }, {});

      return {
        ...state,
        themeName: action.payload.themeName,
        themeCustomizations: { ...state.themeCustomizations, ...newCustomizations }
      };

    case UPDATE_THEME_PROPERTY.REQUEST:
    case UPDATE_THEME_PROPERTY.ERROR:
      return state;

    case UPDATE_THEME_PROPERTY.SUCCESS:
      return {
        ...state,
        themeCustomizations: {
          ...state.themeCustomizations,
          [action.payload.result.props?.prop]: action.payload.result.props?.value
        }
      };

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS:
      const {
        result: {
          content = undefined,
          agentProperties = {}
        }
      } = action.payload;

      if (content === false) {
        return state;
      }

      return {
        ...state,
        themeName: agentProperties.activeTheme,
        themePreview: {},
        themeCustomizations: {
          [THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR]: agentProperties[THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR],
          [THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR]: agentProperties[THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR],
          [THEME_CUSTOMIZATION_KEYS.CHAT_BG_COLOR]: agentProperties[THEME_CUSTOMIZATION_KEYS.CHAT_BG_COLOR],
          [THEME_CUSTOMIZATION_KEYS.FONT_FAMILY]: agentProperties[THEME_CUSTOMIZATION_KEYS.FONT_FAMILY],
          [THEME_CUSTOMIZATION_KEYS.FONT_COLOR]: agentProperties[THEME_CUSTOMIZATION_KEYS.FONT_COLOR],
          [THEME_CUSTOMIZATION_KEYS.BUTTON_BG_COLOR]: agentProperties[THEME_CUSTOMIZATION_KEYS.BUTTON_BG_COLOR],
          [THEME_CUSTOMIZATION_KEYS.BUTTON_ICON_BG_COLOR]: agentProperties[THEME_CUSTOMIZATION_KEYS.BUTTON_ICON_BG_COLOR]
        }
      };

    default:
      return state;
  }
};

// Theme action creators
export const themeActionCreators = {
  previewTheme: properties => ({ type: PREVIEW_THEME, payload: properties }),

  updateThemeRequest: () => ({
    type: UPDATE_THEME.REQUEST
  }),

  updateThemeSuccess: (result, themeName) => ({
    type: UPDATE_THEME.SUCCESS,
    payload: { result, themeName }
  }),

  updateThemeError: () => ({
    type: UPDATE_THEME.ERROR
  }),

  updateThemePropertyRequest: () => ({
    type: UPDATE_THEME_PROPERTY.REQUEST
  }),

  updateThemePropertySuccess: result => ({
    type: UPDATE_THEME_PROPERTY.SUCCESS,
    payload: { result }
  }),

  updateThemePropertyError: () => ({
    type: UPDATE_THEME_PROPERTY.ERROR
  })
};

const themeRequests = {
  saveTheme: defineRequest('theme/saveTheme', (agentId, data, apiKey) => updateAgentProperty(agentId, data, apiKey), [
    themeActionCreators.updateThemeRequest,
    themeActionCreators.updateThemeSuccess,
    themeActionCreators.updateThemeError
  ], (_, __, ___, themeName) => [themeName]),
  saveThemeProperty: defineRequest('theme/saveThemeProperty', (...args) => updateAgentProperty(...args), [
    themeActionCreators.updateThemePropertyRequest,
    themeActionCreators.updateThemePropertySuccess,
    themeActionCreators.updateThemePropertyError
  ])
};

export const themeEffects = requestActions(themeRequests);

export function* themeSaga() {
  yield* watchRequests(themeRequests);
}
