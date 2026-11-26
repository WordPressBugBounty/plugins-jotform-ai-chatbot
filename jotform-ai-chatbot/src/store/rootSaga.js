import { all, spawn } from 'redux-saga/effects';

import { agentSaga } from './slices/agentSlice';
import { avatarSaga } from './slices/avatarSlice';
import { conversationSaga } from './slices/conversationSlice';
import { customizationSaga } from './slices/customizationSlice';
import { materialSaga } from './slices/materialSlice';
import { platformSaga } from './slices/platformSlice';
import { themeSaga } from './slices/themeSlice';
import { userSaga } from './slices/userSlice';
import { visibilitySaga } from './slices/visibilitySlice';
import { woocommerceSaga } from './slices/woocommerceSlice';

export function* rootSaga() {
  yield all([
    spawn(agentSaga),
    spawn(avatarSaga),
    spawn(conversationSaga),
    spawn(customizationSaga),
    spawn(materialSaga),
    spawn(platformSaga),
    spawn(themeSaga),
    spawn(userSaga),
    spawn(visibilitySaga),
    spawn(woocommerceSaga)
  ]);
}
