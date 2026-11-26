import { applyMiddleware, legacy_createStore as createStore } from 'redux';
import createSagaMiddleware from 'redux-saga';

import { rootSaga } from './rootSaga';
import { createWizardInitialState, rootReducer } from './slices/rootReducer';

export const createWizardStore = (overrides = {}) => {
  const sagaMiddleware = createSagaMiddleware();
  const store = createStore(
    rootReducer,
    createWizardInitialState(overrides),
    applyMiddleware(sagaMiddleware)
  );
  sagaMiddleware.run(rootSaga);

  let snapshot;
  let wizardState;
  const getWizardState = () => {
    const current = store.getState();
    if (snapshot !== current) {
      snapshot = current;
      wizardState = Object.assign({}, ...Object.values(current));
    }
    return wizardState;
  };

  return { ...store, getWizardState };
};
