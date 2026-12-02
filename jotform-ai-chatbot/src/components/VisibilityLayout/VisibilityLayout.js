import React, { useEffect, useState } from 'react';

import { saveInstallment } from '../../api';
import {
  ALL_TEXTS, AUTO_OPEN_CHAT_VALUES, CUSTOMIZATION_KEYS, OPEN_BY_DEFAULT_OPTIONS, POSITION, VERBAL_TOGGLE, VISIBILITY_LAYOUT
} from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS } from '../../store';
import { toCamelCase } from '../../utils';
import Dropdown from '../UI/Dropdown';
import Radio from '../UI/Radio';
import Toggle from '../UI/Toggle';

const VisibilityLayout = () => {
  const { state, dispatch } = useWizard();

  const {
    step, customizations
  } = state;

  const {
    greeting, pulse, position, autoOpenChatIn, layout
  } = customizations;

  const [selectedLayout, setSelectedLayout] = useState(layout);

  const pulseBool = pulse === VERBAL_TOGGLE.YES;

  useEffect(() => {
    saveInstallment(`${toCamelCase(step)}Step`);
  }, []);

  const handleChangeLayout = newLayout => {
    if (newLayout === selectedLayout) return;
    setSelectedLayout(newLayout);
    const patch = { [CUSTOMIZATION_KEYS.LAYOUT]: newLayout };
    if (newLayout === VISIBILITY_LAYOUT.EXTENDED.value) {
      patch[CUSTOMIZATION_KEYS.AUTO_OPEN_CHAT] = AUTO_OPEN_CHAT_VALUES.NEVER;
    }
    dispatch(ACTION_CREATORS.updatePopover(patch));
    saveInstallment(`layout_${newLayout}`);
  };

  const handleChangePulsing = value => {
    const verbalVal = value ? VERBAL_TOGGLE.YES : VERBAL_TOGGLE.NO;
    dispatch(ACTION_CREATORS.updatePopover({ [CUSTOMIZATION_KEYS.PULSE]: verbalVal }));
  };

  const handleChangePosition = value => {
    dispatch(ACTION_CREATORS.updatePopover({ [CUSTOMIZATION_KEYS.POSITION]: value }));
  };

  const handleOpenByDefaultChange = value => {
    dispatch(ACTION_CREATORS.updatePopover({ [CUSTOMIZATION_KEYS.AUTO_OPEN_CHAT]: value }));
  };

  return (
    <>
      <div className='jfpContent-wrapper--customization-layout'>
        {/* visible on */}
        <div className='customize-option layout'>
          <div className='customize-option layout-new'>
            <div className='jfpContent-wrapper--customization-title'>
              <div>
                <h3>{ALL_TEXTS.LAYOUT}</h3>
                <p>{ALL_TEXTS.CHOOSE_HOW_CHATBOT_APPEARS}</p>
              </div>
            </div>
            <Dropdown
              colorStyle='default'
              size='small'
              theme='light'
              ariaLabel={ALL_TEXTS.LAYOUT}
              value={selectedLayout}
              onChange={handleChangeLayout}
            >
              {Object.values(VISIBILITY_LAYOUT).map(({ value, text }) => (
                <option
                  key={value}
                  value={value}
                >
                  {text}
                </option>
              ))}
            </Dropdown>
          </div>
        </div>
        {/* position */}
        <div className='customize-option position'>
          <div className='jfpContent-wrapper--customization-title'>
            <div>
              <h3 id='jaic-position-label'>{ALL_TEXTS.POSITION}</h3>
              <p>{ALL_TEXTS.CHOOSE_THE_AI_AGENT}</p>
            </div>
          </div>
          <ul className='jfpContent-wrapper--customization-position' role='radiogroup' aria-labelledby='jaic-position-label'>
            <li role='none'>
              <Radio
                label={ALL_TEXTS.LEFT}
                onChange={() => handleChangePosition(POSITION.LEFT)}
                size='small'
                value={POSITION.LEFT}
                name='position'
                checked={position === POSITION.LEFT}
              />
            </li>
            <li role='none'>
              <Radio
                label={ALL_TEXTS.RIGHT}
                onChange={() => handleChangePosition(POSITION.RIGHT)}
                size='small'
                value={POSITION.RIGHT}
                name='position'
                checked={position === POSITION.RIGHT}
              />
            </li>
          </ul>
        </div>
        {selectedLayout === VISIBILITY_LAYOUT.MINIMAL.value && (
          <>
            {greeting === VERBAL_TOGGLE.YES && (
              <div className='customize-option pulse'>
                <div className='jfpContent-wrapper--customization-title'>
                  <div>
                    <h3>{ALL_TEXTS.PULSING}</h3>
                    <p>{ALL_TEXTS.ADD_A_PULSE_EFFECT}</p>
                  </div>
                  <Toggle ariaLabel={ALL_TEXTS.PULSING} checked={pulseBool} onChange={() => handleChangePulsing(!pulseBool)} />
                </div>
              </div>
            )}
            {/* open by default */}
            <div className='customize-option open'>
              <div className='jfpContent-wrapper--customization-title'>
                <div>
                  <h3>{ALL_TEXTS.OPEN_BY_DEFAULT}</h3>
                  <p>{ALL_TEXTS.CHOOSE_WHEN_CHATBOT_WILL_APPEAR}</p>
                </div>
              </div>
              <Dropdown
                colorStyle='default'
                size='small'
                theme='light'
                ariaLabel={ALL_TEXTS.OPEN_BY_DEFAULT}
                value={autoOpenChatIn}
                onChange={value => handleOpenByDefaultChange(value)}
              >
                {OPEN_BY_DEFAULT_OPTIONS.map(({ value, text }) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {text}
                  </option>
                ))}
              </Dropdown>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default VisibilityLayout;
