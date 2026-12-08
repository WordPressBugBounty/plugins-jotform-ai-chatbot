import React, { useEffect, useRef, useState } from 'react';
import { object } from 'prop-types';

import { saveInstallment } from '../../api';
import IconArrowRight from '../../assets/svg/IconArrowRight.svg';
import LogoJotformColor from '../../assets/svg/LogoJotformColor.svg';
import { ALL_TEXTS } from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import { toCamelCase } from '../../utils';
import NetworkError from '../NetworkError';
import Button from '../UI/Button';
import Input from '../UI/Input';

const JOTFORM_ORIGIN = 'https://www.jotform.com';

const getEnterpriseOrigin = (input) => {
  const domain = input.trim();
  const url = new URL(domain.includes('://') ? domain : `https://${domain}`);
  if (url.protocol !== 'https:' || url.username || url.password || url.port
      || !/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname)) {
    throw new Error('Invalid Enterprise domain');
  }
  return url.origin;
};

const getLoginURL = (origin, isEnterprise) => {
  const authorize = new URL('/api/oauth.php', origin);
  authorize.search = new URLSearchParams({
    registrationType: 'oauth',
    client_id: 'Jotform Wordpress AI Chatbot',
    access_type: 'full',
    auth_type: 'login',
    ref: `${window.location.origin}/`,
    integration_auth: '1',
    rk: '0',
    wpPlugin: '1'
  });
  if (!isEnterprise) return authorize;

  // Start in the Enterprise login window so the SSO callback can reach its WordPress opener.
  const login = new URL('/login', origin);
  login.searchParams.set('rp', authorize.toString());
  return login;
};

const InitialStep = ({
  customTexts = {}
}) => {
  const { state, dispatch } = useWizard();
  const {
    step, showNetworkError
  } = state;

  const loginAttempt = useRef(null);
  const [isEnterprise, setIsEnterprise] = useState(false);
  const [enterpriseDomain, setEnterpriseDomain] = useState('');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (showNetworkError) return;
    saveInstallment(`${toCamelCase(step)}Step`);
  }, []);

  useEffect(() => {
    const handleLoginMessage = async ({ source, origin, data }) => {
      const attempt = loginAttempt.current;
      if (!attempt || source !== attempt.popup || origin !== attempt.origin) return;
      if (data !== false && (typeof data !== 'string' || !data.startsWith('login:'))) return;

      const key = typeof data === 'string' && data.match(/^login:([a-z0-9_-]+)$/i)?.[1];
      loginAttempt.current = null;
      attempt.popup.close();
      setIsLoginOpen(false);
      if (!key || key === '0') {
        setError(ALL_TEXTS.COULD_NOT_CONNECT_JOTFORM);
        return;
      }

      setIsConnecting(true);
      try {
        const saved = await waitForRequest(dispatch, ACTION_CREATORS.savePlatformSetting({
          action: 'update', key: 'apiKey|enterpriseDomain', value: `${key}|${attempt.enterpriseDomain}`
        }));
        if (Number(saved?.status) !== 200) throw new Error();
        const settings = await waitForRequest(
          dispatch,
          ACTION_CREATORS.loadPlatformSettings({ action: 'createSettings' })
        );
        if (settings?.data?.PROVIDER_API_KEY !== key) throw new Error();
        saveInstallment('letsStartButton');
      } catch {
        setError(ALL_TEXTS.COULD_NOT_CONNECT_JOTFORM);
      } finally {
        setIsConnecting(false);
      }
    };

    window.addEventListener('message', handleLoginMessage);
    return () => {
      window.removeEventListener('message', handleLoginMessage);
      loginAttempt.current?.popup.close();
      loginAttempt.current = null;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!isLoginOpen) return undefined;
    const timer = window.setInterval(() => {
      if (loginAttempt.current?.popup.closed) setIsLoginOpen(false);
    }, 500);
    return () => window.clearInterval(timer);
  }, [isLoginOpen]);

  const handleConnect = (event) => {
    event.preventDefault();
    if (loginAttempt.current && !loginAttempt.current.popup.closed) {
      loginAttempt.current.popup.focus();
      return;
    }
    loginAttempt.current = null;

    let origin;
    try {
      origin = isEnterprise ? getEnterpriseOrigin(enterpriseDomain) : JOTFORM_ORIGIN;
    } catch {
      setError(ALL_TEXTS.INVALID_ENTERPRISE_DOMAIN);
      return;
    }

    const popup = window.open(getLoginURL(origin, isEnterprise).toString(), '_blank', 'popup,width=600,height=720');
    if (!popup) {
      setError(ALL_TEXTS.JOTFORM_LOGIN_POPUP_BLOCKED);
      return;
    }
    loginAttempt.current = { popup, origin, enterpriseDomain: isEnterprise ? new URL(origin).hostname : '' };
    setError('');
    setIsLoginOpen(true);
  };

  return (
    <>
      <div className='first-step'>
        <div className='first-step--logo'>
          <LogoJotformColor width='148' height='28' />
        </div>
        <h2>{customTexts.title || ALL_TEXTS.READ_TO_BUILD_YOUR_AI}</h2>
        <p>{customTexts.subtitle || ALL_TEXTS.CREATE_AND_CUSTOMIZE_YOUR_AI}</p>
        <form className='first-step--connection' onSubmit={handleConnect}>
          {isEnterprise && (
            <>
              <label htmlFor='jotform-enterprise-domain'>{ALL_TEXTS.ENTERPRISE_DOMAIN}</label>
              <Input
                id='jotform-enterprise-domain'
                autoComplete='off'
                value={enterpriseDomain}
                disabled={isLoginOpen || isConnecting}
                onChange={event => setEnterpriseDomain(event.target.value)}
              />
            </>
          )}
          <Button
            endIcon={<IconArrowRight />}
            className='lets-start buttonRTL'
            type='submit'
            loader={isConnecting}
          >
            {ALL_TEXTS.LETS_START}
          </Button>
          <Button
            className='enterprise-sign-in'
            variant='ghost'
            disabled={isLoginOpen || isConnecting}
            onClick={() => {
              loginAttempt.current = null;
              setError('');
              setIsEnterprise(!isEnterprise);
            }}
          >
            {isEnterprise ? ALL_TEXTS.JOTFORM_SIGN_IN : ALL_TEXTS.JOTFORM_ENTERPRISE_SIGN_IN}
          </Button>
        </form>
        {isLoginOpen && <p role='status'>{ALL_TEXTS.JOTFORM_LOGIN_POPUP_OPEN}</p>}
        {error && <p role='alert'>{error}</p>}
      </div>
      {showNetworkError && <NetworkError />}
    </>
  );
};

export default InitialStep;

InitialStep.propTypes = {
  customTexts: object
};
