import { useContext, useSyncExternalStore } from 'react';

import { WizardContext } from '../context';

export const useWizard = () => {
  const store = useContext(WizardContext);
  const state = useSyncExternalStore(store.subscribe, store.getWizardState);
  return { state, dispatch: store.dispatch };
};
