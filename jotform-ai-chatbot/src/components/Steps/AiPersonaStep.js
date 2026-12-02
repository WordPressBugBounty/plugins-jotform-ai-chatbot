import React, {
  useEffect, useMemo
} from 'react';
import debounce from 'lodash/debounce';

import '../../styles/chattiness.scss';

import { saveInstallment } from '../../api';
import {
  ALL_TEXTS, CHATTINESS_LEVELS, CUSTOMIZATION_KEYS,
  LANGUAGES, TONE_OF_VOICES, VERBAL_TOGGLE, VISIBILITY_LAYOUT, WRITING_DEBOUNCE_TIMEOUT
} from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import { toCamelCase } from '../../utils';
import Avatar from '../Avatar';
import { ChatGuidelines } from '../ChatGuidelines';
import Button from '../UI/Button';
import Dropdown from '../UI/Dropdown';
import Input from '../UI/Input';
import Toggle from '../UI/Toggle';

const AiPersonaStep = () => {
  const {
    state, dispatch
  } = useWizard();

  const indexToPercentage = index => `${(Number(index) - 1) * (100 / (CHATTINESS_LEVELS.length - 1))}%`;

  const {
    step,
    agentName,
    agentNameDraft,
    agentRole,
    agentRoleDraft,
    agentLanguage,
    agentToneOfVoice,
    customizations,
    agentChattiness,
    previewAgentId,
    platformSettings: { PROVIDER_API_KEY }
  } = state;

  const { greeting, greetingMessage, layout } = customizations;

  const greetingBool = greeting === VERBAL_TOGGLE.YES;

  useEffect(() => {
    saveInstallment(`${toCamelCase(step)}Step`);
  }, []);

  const debouncedUpdateAgentName = useMemo(() => debounce(async value => {
    const result = await waitForRequest(dispatch, ACTION_CREATORS.saveAgentIdentity(previewAgentId, { name: value }, PROVIDER_API_KEY));
    if (result !== null) dispatch(ACTION_CREATORS.setAgentName(value, previewAgentId));
  }, WRITING_DEBOUNCE_TIMEOUT), [dispatch, previewAgentId, PROVIDER_API_KEY]);

  const handleNameChange = value => {
    dispatch(ACTION_CREATORS.setAgentNameDraft(value));
    debouncedUpdateAgentName(value);
  };

  // greeting message
  const handleChangeGreetingText = value => {
    dispatch(ACTION_CREATORS.updatePopover({ [CUSTOMIZATION_KEYS.GREETING_MESSAGE]: value }));
  };

  const handleChangeGreeting = value => {
    const verbalVal = value ? VERBAL_TOGGLE.YES : VERBAL_TOGGLE.NO;
    dispatch(ACTION_CREATORS.updatePopover({ [CUSTOMIZATION_KEYS.GREETING]: verbalVal }));
  };

  // agent properties
  const updateAgentProp = async (prop, value) => {
    const result = await waitForRequest(dispatch, ACTION_CREATORS.saveAgentProperty(previewAgentId, { prop, type: 'agent', value }, PROVIDER_API_KEY));
    if (!result?.props) return;
    if (prop === 'chattiness') dispatch(ACTION_CREATORS.setAgentChattiness(value));
    if (prop === 'language') dispatch(ACTION_CREATORS.setAgentLanguage(value));
    if (prop === 'tone') dispatch(ACTION_CREATORS.setAgentToneOfVoice(value));
  };

  const debouncedUpdateAgentRole = useMemo(() => debounce(async value => {
    const property = { prop: 'role', type: 'agent', value };
    const result = await waitForRequest(dispatch, ACTION_CREATORS.saveAgentProperty(previewAgentId, property, PROVIDER_API_KEY));
    if (result?.props) dispatch(ACTION_CREATORS.setAgentRole(result.props.value, previewAgentId));
  }, WRITING_DEBOUNCE_TIMEOUT), [dispatch, previewAgentId, PROVIDER_API_KEY]);

  const handleAgentRoleChange = value => {
    dispatch(ACTION_CREATORS.setAgentRoleDraft(value));
    debouncedUpdateAgentRole(value);
  };

  const handleAgentPropChange = (prop, value) => {
    updateAgentProp(prop, value);
  };

  const roleOptions = ['Customer Service Agent', 'Human Resources Agent', 'Contact Sales Agent'];

  return (
    <>
      <div className='jfpContent-wrapper--ai-persona'>
        <h2 className='sr-only'>{ALL_TEXTS.AI_PERSONA}</h2>
        <Avatar />
        <hr className='jfpContent-wrapper--line line-2x' />
        {/* agent name */}
        <div className='jfpContent-wrapper--ai-persona-title'>
          <div>
            <h3 id='jaic-agent-name-label'>{ALL_TEXTS.AGENT_NAME}</h3>
            <p id='jaic-agent-name-hint'>{ALL_TEXTS.GIVE_A_NAME_TO_YOUR_AGENT_THAT_WILL_BE_DISPLAYED_IN_THE_CONVERSATION}</p>
          </div>
          <Input
            type='text'
            aria-labelledby='jaic-agent-name-label'
            aria-describedby='jaic-agent-name-hint'
            value={agentNameDraft ?? agentName ?? ''}
            onChange={e => handleNameChange(e.target.value)}
          />
        </div>
        <hr className='jfpContent-wrapper--line line-2x' />
        {/* agent role */}
        <div className='jfpContent-wrapper--ai-persona-title'>
          <div>
            <h3 id='jaic-agent-role-label'>{ALL_TEXTS.AGENT_ROLE}</h3>
            <p id='jaic-agent-role-hint'>{ALL_TEXTS.DESCRIPTION_YOUR_AGENTS_JOB_TITLE}</p>
          </div>
          <Input
            type='text'
            aria-labelledby='jaic-agent-role-label'
            aria-describedby='jaic-agent-role-hint'
            value={agentRoleDraft ?? agentRole ?? ''}
            onChange={e => handleAgentRoleChange(e.target.value)}
          />
          <div className='role-options'>
            {roleOptions.map(option => (
              <Button
                key={option}
                variant='ghost'
                rounded
                title={option}
                size='small'
                onClick={() => {
                  handleAgentRoleChange(option);
                }}
              >
                {option}
              </Button>
            ))}
          </div>
        </div>
        <hr className='jfpContent-wrapper--line line-2x' />
        {/* default language */}
        <div className='jfpContent-wrapper--ai-persona-title'>
          <div>
            <h3>{ALL_TEXTS.DEFAULT_LANGUAGE}</h3>
            <p>{ALL_TEXTS.SELECT_THE_LANGUAGE}</p>
          </div>
          <Dropdown
            ariaLabel={ALL_TEXTS.DEFAULT_LANGUAGE}
            value={agentLanguage}
            onChange={value => handleAgentPropChange('language', value)}
          >
            {LANGUAGES.map(({ value, text, icon }) => (
              <option key={value} value={value}>{`${icon} ${text}`}</option>
            ))}
          </Dropdown>
        </div>
        {/* tone of voice */}
        <div className='jfpContent-wrapper--ai-persona-title'>
          <div>
            <h3>{ALL_TEXTS.TONE_OF_VOICE}</h3>
            <p>{ALL_TEXTS.SELECT_HOW_TO_COMMUNICATE}</p>
          </div>
          <Dropdown
            ariaLabel={ALL_TEXTS.TONE_OF_VOICE}
            value={agentToneOfVoice}
            onChange={value => handleAgentPropChange('tone', value)}
          >
            {TONE_OF_VOICES.map(({ value, text, emoji }) => (
              <option
                key={value}
                value={value}
              >
                {`${emoji} ${text}`}
              </option>
            ))}
          </Dropdown>
        </div>
        <hr className='jfpContent-wrapper--line line-2x' />
        {/* greeting message */}
        {layout === VISIBILITY_LAYOUT.MINIMAL.value && (
        <>
          <div className='jfpContent-wrapper--ai-persona-title'>
            <div className='jfpContent-wrapper--ai-persona-greeting'>
              <div>
                <h3 id='jaic-greeting-label'>{ALL_TEXTS.GREETING_MESSAGE}</h3>
                <p id='jaic-greeting-hint'>{ALL_TEXTS.SHOW_A_MESSAGE_TO_GREET_USERS}</p>
              </div>
              <Toggle
                ariaLabel={ALL_TEXTS.GREETING_MESSAGE}
                describedBy='jaic-greeting-hint'
                checked={greetingBool}
                onChange={() => handleChangeGreeting(!greetingBool)}
              />
            </div>
            <Input
              maxLength={80}
              aria-labelledby='jaic-greeting-label'
              value={greetingMessage}
              placeholder={ALL_TEXTS.HOW_CAN_I_HELP_YOU}
              onChange={e => handleChangeGreetingText(e.target.value)}
              disabled={!greetingBool}
            />
          </div>
          <hr className='jfpContent-wrapper--line' />
        </>
        )}
        {/* agent chattiness */}
        <div className='jfpContent-wrapper--ai-persona-title'>
          <div>
            <h3 id='jaic-chattiness-label'>{ALL_TEXTS.CHATTINESS}</h3>
            <p id='jaic-chattiness-hint'>{ALL_TEXTS.SPECIFY_THE_DESIRED_LEVEL_OF_DETAIL_IN_THE_AGENTS_RESPONSES}</p>
          </div>
          <input
            className='chattiness-slider'
            type='range'
            aria-labelledby='jaic-chattiness-label'
            aria-describedby='jaic-chattiness-hint'
            aria-valuetext={CHATTINESS_LEVELS[Number(agentChattiness) - 1]?.title}
            min='1'
            max={CHATTINESS_LEVELS.length}
            value={agentChattiness}
            onChange={e => handleAgentPropChange('chattiness', e.target.value)}
            style={{ '--value': `${indexToPercentage(agentChattiness) || '0%'}` }}
          />
          <div className='chattiness-slider--labels'>
            {CHATTINESS_LEVELS.map(level => (
              <div key={level.title}>
                <span>{level.title}</span>
              </div>
            ))}
          </div>
        </div>
        <ChatGuidelines key={previewAgentId} />
      </div>
    </>
  );
};

export default AiPersonaStep;
