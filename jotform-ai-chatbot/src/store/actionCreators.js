import { agentActionCreators, agentEffects } from './slices/agentSlice';
import { avatarActionCreators, avatarEffects } from './slices/avatarSlice';
import { conversationActionCreators, conversationEffects } from './slices/conversationSlice';
import { customizationActionCreators } from './slices/customizationSlice';
import { materialActionCreators, materialEffects } from './slices/materialSlice';
import { platformActionCreators, platformEffects } from './slices/platformSlice';
import { themeActionCreators, themeEffects } from './slices/themeSlice';
import { uiActionCreators } from './slices/uiSlice';
import { userActionCreators, userEffects } from './slices/userSlice';
import { visibilityActionCreators, visibilityEffects } from './slices/visibilitySlice';
import { woocommerceActionCreators, woocommerceEffects } from './slices/woocommerceSlice';

// Combined action creators from all slices
export const ACTION_CREATORS = {
  // User actions
  ...userActionCreators,
  ...userEffects,

  // Agent actions
  ...agentActionCreators,
  ...agentEffects,

  // Avatar actions
  ...avatarActionCreators,
  ...avatarEffects,

  // Material actions
  ...materialActionCreators,
  ...materialEffects,

  // Theme actions
  ...themeActionCreators,
  ...themeEffects,
  ...customizationActionCreators,
  ...visibilityActionCreators,
  ...visibilityEffects,

  // Platform actions
  ...platformActionCreators,
  ...platformEffects,

  // Conversation actions
  ...conversationActionCreators,
  ...conversationEffects,

  // UI actions
  ...uiActionCreators,

  // Woocommerce actions
  ...woocommerceActionCreators,
  ...woocommerceEffects
};
