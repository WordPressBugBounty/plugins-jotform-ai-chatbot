import React, { useCallback, useEffect } from 'react';

import { ALL_TEXTS } from '../../constants';
import { useEffectIgnoreFirst, useWizard } from '../../hooks';
import { ACTION_CREATORS } from '../../store';
import Loading from './Loading';
import Abilities from './woocommerce/Abilities';
import ActivationInfoBox from './woocommerce/ActivationInfoBox';
import ConnectedStore from './woocommerce/ConnectedStore';
import LocalhostError from './woocommerce/LocalhostError';
import StoreConnection from './woocommerce/StoreConnection';

const Woocommerce = () => {
  const {
    dispatch, state
  } = useWizard();

  const {
    previewAgentId,
    platformSettings: {
      PROVIDER_API_KEY, PLATFORM_URL,
      PLATFORM_WOOCOMMERCE_AVAILABLE,
      PLATFORM_PERMALINK_STRUCTURE,
      PLATFORM_DOMAIN
    },
    woocommerce: {
      consumerKey, abilities, isConnected, isSettingsLoading, isConnectLoading, invalidCredentialsError, errorCode
    }
  } = state;

  const isLocalhost = PLATFORM_DOMAIN === 'localhost';
  const integrationOptions = Object.keys(abilities).filter(abilityKey => abilities[abilityKey] === true);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(ACTION_CREATORS.resetInvalidCredentialsError());
    }, 3000);
    return () => clearTimeout(timer);
  }, [invalidCredentialsError]);

  const setWoocommerceSettings = useCallback(
    ({ key = '', secret = '' } = {}) => {
      const data = {
        ...(key && { consumerKey: key }),
        ...(secret && { consumerSecret: secret }),
        storeUrl: window.location.hostname,
        agentId: previewAgentId,
        integrationOptions
      };
      dispatch(ACTION_CREATORS.connectWoocommerce(data, PROVIDER_API_KEY));
    },
    [consumerKey, previewAgentId, integrationOptions]
  );

  const updateWoocommerceSettings = useCallback(
    () => {
      const data = {
        storeUrl: window.location.hostname,
        integrationOptions
      };
      dispatch(ACTION_CREATORS.saveWoocommerceOptions(previewAgentId, data, PROVIDER_API_KEY));
    },
    [previewAgentId, integrationOptions]
  );

  const getWoocommerceSettings = useCallback(() => {
    if (!PLATFORM_WOOCOMMERCE_AVAILABLE) return;
    dispatch(ACTION_CREATORS.loadWoocommerceSettings(previewAgentId, window.location.hostname, PROVIDER_API_KEY));
  }, [previewAgentId, PLATFORM_WOOCOMMERCE_AVAILABLE]);

  const disconnectWoocommerceStore = useCallback(() => {
    const data = {
      storeUrl: window.location.hostname,
      agentId: previewAgentId
    };
    dispatch(ACTION_CREATORS.disconnectWoocommerce(data, PROVIDER_API_KEY));
  }, [previewAgentId]);

  useEffect(() => {
    getWoocommerceSettings();
  }, []);

  useEffectIgnoreFirst(() => {
    updateWoocommerceSettings();
  }, [abilities]);

  return (
    <div className='jfpContent-wrapper--settings-options-wrapper'>
      <h2 className='jfpContent-wrapper--settings-options-wrapper-title'>
        {ALL_TEXTS.WOOCOMMERCE_STORE_SETTINGS}
      </h2>
      {isLocalhost && <LocalhostError />}
      {!isLocalhost && !PLATFORM_WOOCOMMERCE_AVAILABLE && <ActivationInfoBox />}
      {PLATFORM_WOOCOMMERCE_AVAILABLE && isSettingsLoading && <Loading />}
      {PLATFORM_WOOCOMMERCE_AVAILABLE && !isSettingsLoading && (
        <>
          {!isConnected && (
            <StoreConnection
              errorCode={errorCode}
              previewAgentId={previewAgentId}
              platformUrl={PLATFORM_URL}
              isConnectLoading={isConnectLoading}
              invalidCredentialsError={invalidCredentialsError}
              permalinkStructure={PLATFORM_PERMALINK_STRUCTURE}
              setWoocommerceSettings={setWoocommerceSettings}
            />
          )}
          {isConnected && <ConnectedStore disconnectStore={disconnectWoocommerceStore} />}
        </>
      )}
      <Abilities
        isConnected={isConnected}
      />
    </div>
  );
};

export default Woocommerce;
