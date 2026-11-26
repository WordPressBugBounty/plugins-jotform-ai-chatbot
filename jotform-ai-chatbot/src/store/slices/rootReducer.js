import { combineReducers } from 'redux';

import { agentInitialState, agentReducer } from './agentSlice';
import { avatarInitialState, avatarReducer } from './avatarSlice';
import { conversationInitialState, conversationReducer } from './conversationSlice';
import { customizationInitialState, customizationReducer } from './customizationSlice';
import { materialInitialState, materialReducer } from './materialSlice';
import { platformInitialState, platformReducer } from './platformSlice';
import { themeInitialState, themeReducer } from './themeSlice';
import { uiInitialState, uiReducer } from './uiSlice';
import { userInitialState, userReducer } from './userSlice';
import { visibilityInitialState, visibilityReducer } from './visibilitySlice';
import { woocommerceInitialState, woocommerceReducer } from './woocommerceSlice';

const initialState = {
  user: userInitialState,
  agent: agentInitialState,
  avatar: avatarInitialState,
  material: materialInitialState,
  customization: customizationInitialState,
  theme: themeInitialState,
  platform: platformInitialState,
  visibility: visibilityInitialState,
  conversation: conversationInitialState,
  ui: uiInitialState,
  woocommerce: woocommerceInitialState
};

export const createWizardInitialState = overrides => Object.fromEntries(
  Object.entries(initialState).map(([slice, defaults]) => [
    slice,
    Object.fromEntries(Object.entries(defaults).map(([key, value]) => [
      key, Object.prototype.hasOwnProperty.call(overrides, key) ? overrides[key] : value
    ]))
  ])
);

export const rootReducer = combineReducers({
  user: userReducer,
  agent: agentReducer,
  avatar: avatarReducer,
  material: materialReducer,
  customization: customizationReducer,
  theme: themeReducer,
  platform: platformReducer,
  visibility: visibilityReducer,
  conversation: conversationReducer,
  ui: uiReducer,
  woocommerce: woocommerceReducer
});
