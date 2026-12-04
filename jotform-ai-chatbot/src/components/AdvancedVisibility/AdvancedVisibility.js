import React, { useId, useRef, useState } from 'react';

import { saveInstallment } from '../../api';
import {
  ALL_TEXTS, DYNAMIC_TEXTS,
  POSITION, SELECTION_OPTIONS, SELECTION_TYPE_LABELS, SELECTION_TYPE_VALUES,
  URL_MATCH_OPTIONS, URL_MATCH_TYPE_LABELS, URL_MATCH_TYPE_VALUES, VISIBILITY_TOGGLE
} from '../../constants';
import { useEffectIgnoreFirst, useWizard } from '../../hooks';
import { ACTION_CREATORS } from '../../store';
import {
  generateTempId, isNumericString, toCamelCase
} from '../../utils';
import Button from '../UI/Button';
import Dropdown from '../UI/Dropdown';
import { IconPlus, IconTrashFilled } from '../UI/Icon';
import Input from '../UI/Input';
import Radio from '../UI/Radio';
import Chip from './Chip';
import InfoBox from './InfoBox';

const AdvancedVisibility = () => {
  const { state, dispatch } = useWizard();
  const {
    step, platformSettings: { PLATFORM_PAGES }, selectedPages, isPublished
  } = state;

  const [inputValue, setInputValue] = useState('');
  const [selectedItems, setSelectedItems] = useState(selectedPages);
  const [urlMatchType, setUrlMatchType] = useState(URL_MATCH_TYPE_VALUES.IS);
  const [selectionType, setSelectionType] = useState(SELECTION_TYPE_VALUES.URL);
  const groupLabelId = useId();
  const groupDescriptionId = useId();
  const validationErrorId = useId();
  const modeOptionsRef = useRef(null);
  const activeMode = selectedItems.active;
  const rules = selectedItems[activeMode] || [];
  const isUrlRule = selectionType === SELECTION_TYPE_VALUES.URL;
  const isDuplicate = rules.some(rule => rule.value === inputValue && rule.type === selectionType && (!isUrlRule || rule.match === urlMatchType));
  let validationError = '';

  if (isUrlRule && isNumericString(inputValue)) {
    validationError = ALL_TEXTS.VISIBILITY_URL_REQUIRED;
  } else if (isDuplicate) {
    validationError = ALL_TEXTS.VISIBILITY_RULE_DUPLICATE;
  }

  const isAddDisabled = !inputValue.trim() || Boolean(validationError);

  useEffectIgnoreFirst(() => {
    const handleSaveWpPageChanges = () => {
      saveInstallment(`saveWpPageChangesButton_${toCamelCase(step)}Step`);
      const pagesData = { action: 'update', key: 'pages', value: JSON.stringify(selectedItems) };
      dispatch(ACTION_CREATORS.savePlatformAgentPages(pagesData));
    };
    handleSaveWpPageChanges();
    dispatch(ACTION_CREATORS.setSelectedPages(selectedItems));
  }, [selectedItems]);

  const handleRadioChange = (value) => {
    setSelectedItems(prev => ({ ...prev, active: value }));
    saveInstallment(`advancedVisibility_${value}`);
  };

  const handleAdd = () => {
    if (isAddDisabled) return;
    setSelectedItems(prev => ({
      ...prev,
      [activeMode]: [
        ...prev[activeMode],
        {
          id: generateTempId(),
          type: selectionType,
          match: urlMatchType,
          value: inputValue
        }
      ]
    }));
    setInputValue('');
    saveInstallment('advancedVisibilityAddButton');
  };

  const handleDelete = (index, event) => {
    const button = event.currentTarget;
    if (document.activeElement === button) {
      const row = button.closest('li');
      const nextFocus = row.nextElementSibling?.querySelector('button')
        ?? row.previousElementSibling?.querySelector('button')
        ?? modeOptionsRef.current?.querySelector('input:checked');
      nextFocus?.focus();
    }

    setSelectedItems(prev => ({ ...prev, [activeMode]: prev[activeMode].filter((_, i) => i !== index) }));
    saveInstallment('advancedVisibilityDeleteButton');
  };

  return (
    <div className='customize-option visibility'>
      <div className='jfpContent-wrapper--customization-title'>
        <div>
          <h3 id={groupLabelId}>{ALL_TEXTS.ADVANCED_VISIBILITY}</h3>
          <p id={groupDescriptionId}>{ALL_TEXTS.CHOOSE_WHERE_CHATBOT_WILL_BE_SHOWN_OR_HIDDEN}</p>
        </div>
        <ul
          className='jfpContent-wrapper--visibility-selection'
          role='radiogroup'
          aria-labelledby={groupLabelId}
          aria-describedby={groupDescriptionId}
          ref={modeOptionsRef}
        >
          <li role='presentation'>
            <Radio
              size='small'
              name='visibility'
              value={POSITION.LEFT}
              label={VISIBILITY_TOGGLE.SHOW_ON.label}
              checked={activeMode === VISIBILITY_TOGGLE.SHOW_ON.value}
              onChange={() => handleRadioChange(VISIBILITY_TOGGLE.SHOW_ON.value)}
            />
          </li>
          <li role='presentation'>
            <Radio
              size='small'
              name='visibility'
              value={POSITION.RIGHT}
              label={VISIBILITY_TOGGLE.HIDE_ON.label}
              checked={activeMode === VISIBILITY_TOGGLE.HIDE_ON.value}
              onChange={() => handleRadioChange(VISIBILITY_TOGGLE.HIDE_ON.value)}
            />
          </li>
        </ul>
      </div>
      <div className='visibility-filter'>
        <div className='visibility-wrapper'>
          <div className='visibility-input'>
            <div className='visibility-domain'>
              {/* type dropdown */}
              <Dropdown
                ariaLabel={ALL_TEXTS.VISIBILITY_RULE_TYPE}
                value={selectionType}
                onChange={value => {
                  setSelectionType(value);
                  setInputValue('');
                }}
              >
                {SELECTION_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </Dropdown>
            </div>

            {isUrlRule ? (
              <div className='visibility-selector'>
                {/* match type dropdown */}
                <Dropdown
                  colorStyle='default'
                  size='small'
                  theme='light'
                  ariaLabel={ALL_TEXTS.VISIBILITY_URL_MATCH_TYPE}
                  value={urlMatchType}
                  onChange={value => setUrlMatchType(value)}
                >
                  {URL_MATCH_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </Dropdown>
                <Input
                  type='text'
                  placeholder={ALL_TEXTS.URL}
                  aria-label={ALL_TEXTS.URL}
                  aria-invalid={validationError ? true : undefined}
                  aria-describedby={validationError ? validationErrorId : undefined}
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  style={{ flex: 1 }}
                  className='visibility-input'
                />
              </div>
            ) : (
              // page dropdown
              <Dropdown
                colorStyle='default'
                size='small'
                theme='light'
                ariaLabel={ALL_TEXTS.VISIBILITY_SELECT_PAGE}
                invalid={Boolean(validationError)}
                describedBy={validationError ? validationErrorId : undefined}
                value={inputValue}
                onChange={value => setInputValue(value)}
                style={{ flex: 1 }}
              >
                <option value=''>{ALL_TEXTS.VISIBILITY_SELECT_PAGE}</option>
                {PLATFORM_PAGES.map(page => (
                  <option key={page.value} value={page.value}>{page.text}</option>
                ))}
              </Dropdown>
            )}
          </div>
          <Button
            startIcon={<IconPlus />}
            aria-disabled={isAddDisabled}
            aria-describedby={validationError ? validationErrorId : undefined}
            onClick={handleAdd}
            aria-label={ALL_TEXTS.VISIBILITY_ADD_RULE}
          >
            {ALL_TEXTS.ADD}
          </Button>
        </div>
        <p id={validationErrorId} role='status' className={validationError ? undefined : 'sr-only'}>
          {validationError}
        </p>
        <p className='sr-only' role='status'>{DYNAMIC_TEXTS.VISIBILITY_RULE_COUNT(rules.length)}</p>
        <ul className='condition-wrapper'>
          {rules.length === 0 && <InfoBox isPublished={isPublished} />}
          {rules.map((item, index) => {
            const isUrlItem = item.type === SELECTION_TYPE_VALUES.URL;
            const matchLabel = item.match === URL_MATCH_TYPE_VALUES.IS
              ? URL_MATCH_TYPE_LABELS.IS
              : URL_MATCH_TYPE_LABELS.STARTS_WITH;
            const itemTitle = isUrlItem
              ? item.value
              : PLATFORM_PAGES.find(page => page.value === item.value)?.text || item.text || item.value;
            const ruleName = isUrlItem ? `${matchLabel} ${itemTitle}` : itemTitle;

            return (
              <li key={item.id} className='condition-chips'>
                <Chip>{isUrlItem ? SELECTION_TYPE_LABELS.URL : SELECTION_TYPE_LABELS.PAGE}</Chip>{' '}
                {isUrlItem && <Chip>{matchLabel}</Chip>}{' '}
                <span className='value'>{itemTitle}</span>
                <Button
                  className='delete-btn'
                  startIcon={<IconTrashFilled />}
                  aria-label={DYNAMIC_TEXTS.REMOVE_VISIBILITY_RULE(ruleName)}
                  onClick={event => handleDelete(index, event)}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default AdvancedVisibility;
