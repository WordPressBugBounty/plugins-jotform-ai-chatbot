import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { node, shape } from 'prop-types';

import { ACTION_CREATORS, createWizardStore } from '../store';
import { WizardContext } from './WizardContext';

export const WizardProvider = ({ children, ...props }) => {
  const [store] = useState(() => createWizardStore(props));
  const { dispatch, getState, subscribe } = store;
  const { platform, user } = useSyncExternalStore(subscribe, getState);
  const { PROVIDER_API_KEY } = platform.platformSettings;
  const { refetchUser, refetchLimitWarnings } = user;

  useEffect(() => {
    dispatch(ACTION_CREATORS.bootstrapPlatform({
      PLATFORM_API_URL: document.getElementById('platform_api_url').value,
      PLATFORM_NONCE: document.getElementById('_nonce').value,
      PLATFORM_REFERER: document.getElementsByName('_wp_http_referer')[0].value
    }));
  }, [dispatch]);

  useEffect(() => {
    if (PROVIDER_API_KEY) dispatch(ACTION_CREATORS.loadUser(PROVIDER_API_KEY));
  }, [dispatch, PROVIDER_API_KEY, refetchUser]);

  useEffect(() => {
    if (PROVIDER_API_KEY) dispatch(ACTION_CREATORS.loadLimitWarnings(PROVIDER_API_KEY));
  }, [dispatch, PROVIDER_API_KEY, refetchLimitWarnings]);

  return <WizardContext.Provider value={store}>{children}</WizardContext.Provider>;
};

WizardProvider.propTypes = {
  user: shape({}),
  children: node.isRequired
};
