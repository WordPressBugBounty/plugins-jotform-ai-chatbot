import React, { useRef, useState } from 'react';
import { bool, func, string } from 'prop-types';

import { ALL_TEXTS } from '../../../constants';
import Button from '../../UI/Button';
import { IconPlus } from '../../UI/Icon';
import Input from '../../UI/Input';
import GuidelineInfoBox from './GuidelineInfoBox';
import InvalidCredentialsError from './InvalidCredentialsError';
import NoAgentError from './NoAgentError';
import PermalinkError from './PermalinkError';

const StoreConnection = ({
  errorCode,
  onCredentialsChange,
  platformUrl,
  isConnectLoading,
  permalinkStructure,
  invalidCredentialsError,
  setWoocommerceSettings,
  previewAgentId
}) => {
  const consumerKeyRef = useRef('');
  const consumerSecretRef = useRef('');
  const [isDisabled, setIsDisabled] = useState(true);
  const showPermalinkError = permalinkStructure === 'Plain';

  const handleChange = () => {
    const consumerKey = consumerKeyRef.current?.value;
    const consumerSecret = consumerSecretRef.current?.value;
    setIsDisabled(!consumerKey || !consumerSecret);
    if (invalidCredentialsError) onCredentialsChange();
  };

  const handleConnect = event => {
    event.preventDefault();
    const consumerKey = consumerKeyRef.current?.value;
    const consumerSecret = consumerSecretRef.current?.value;
    if (!previewAgentId || isConnectLoading || !consumerKey || !consumerSecret) return;
    setWoocommerceSettings({
      key: consumerKey,
      secret: consumerSecret
    });
  };

  return (
    <form onSubmit={handleConnect} aria-label={ALL_TEXTS.WOOCOMMERCE_STORE_SETTINGS}>
      {/* consumer key and secret */}
      <div className='jfpContent-wrapper--settings-options-wrapper-input-wrapper'>
        <div className='jfpContent-wrapper--settings-options-wrapper-input'>
          <div className='jfpContent-wrapper--settings-options-wrapper-input-title'>
            <h3 id='consumerKeyTitle'>{ALL_TEXTS.CONSUMER_KEY}</h3>
            <p>{ALL_TEXTS.YOUR_WOO_COMMERCE_API_KEY}</p>
          </div>
          {/* todo: add show/hide key */}
          <Input
            type='text'
            ref={consumerKeyRef}
            placeholder={ALL_TEXTS.KEY_PLACEHOLDER}
            onChange={handleChange}
            aria-labelledby='consumerKeyTitle'
            aria-invalid={invalidCredentialsError || undefined}
            aria-describedby={invalidCredentialsError ? 'jaic-woocommerce-credentials-error' : undefined}
          />
        </div>
        <div className='jfpContent-wrapper--settings-options-wrapper-input'>
          <div className='jfpContent-wrapper--settings-options-wrapper-input-title'>
            <h3 id='consumerSecretTitle'>{ALL_TEXTS.CONSUMER_SECRET}</h3>
            <p>{ALL_TEXTS.YOUR_WOO_COMMERCE_API_SECRET}</p>
          </div>
          {/* todo: add show/hide key */}
          <Input
            type='password'
            ref={consumerSecretRef}
            placeholder={ALL_TEXTS.SECRET_PLACEHOLDER}
            onChange={handleChange}
            aria-labelledby='consumerSecretTitle'
            aria-invalid={invalidCredentialsError || undefined}
            aria-describedby={invalidCredentialsError ? 'jaic-woocommerce-credentials-error' : undefined}
          />
        </div>
      </div>
      {/* info boxes */}
      <GuidelineInfoBox />
      {showPermalinkError && <PermalinkError platformUrl={platformUrl} />}
      {/* connect btn */}
      <div className='jfpContent-wrapper--settings-options-connect-btn-wrapper'>
        {invalidCredentialsError && <InvalidCredentialsError errorCode={errorCode} />}
        {!previewAgentId && <NoAgentError />}
        <Button
          loader={isConnectLoading}
          className='jfpContent-wrapper--settings-options-connect-btn'
          startIcon={<IconPlus />}
          colorStyle='primary'
          type='submit'
          disabled={!previewAgentId || isDisabled}
        >
          {ALL_TEXTS.CONNECT}
        </Button>
      </div>
    </form>
  );
};

StoreConnection.propTypes = {
  errorCode: string.isRequired,
  onCredentialsChange: func.isRequired,
  setWoocommerceSettings: func.isRequired,
  platformUrl: string.isRequired,
  permalinkStructure: string.isRequired,
  invalidCredentialsError: bool.isRequired,
  isConnectLoading: bool.isRequired,
  previewAgentId: string.isRequired
};

export default StoreConnection;
