import React, {
  Children, Fragment, isValidElement, useId
} from 'react';
import {
  Listbox, ListboxButton, ListboxOption, ListboxOptions
} from '@headlessui/react';
import {
  bool, func, node, number, oneOfType, string
} from 'prop-types';

import '../../styles/dropdown.scss';

const getOptionValue = ({ props }) => String(props.value ?? props.children);

const Dropdown = ({
  children, value = '', onChange = f => f, ariaLabel, invalid = false, describedBy, anchorPadding
}) => {
  const labelId = useId();
  const selectedId = useId();
  const options = Children.toArray(children).filter(option => isValidElement(option) && option.type === 'option');
  const selected = options.find(option => getOptionValue(option) === String(value ?? ''))
    ?? options.find(option => !option.props.disabled);
  const selectedValue = selected ? getOptionValue(selected) : '';
  const selectedLabel = selected?.props.children ?? ariaLabel;
  const hasSeparateLabel = ariaLabel && selectedLabel !== ariaLabel;
  const handleChange = next => {
    if (next !== selectedValue) onChange(next);
  };
  const handleTriggerKeyDown = event => {
    if (event.key !== 'Enter') return;
    // Headless UI uses Enter to submit the surrounding form.
    event.preventDefault();
    event.currentTarget.click();
  };

  return (
    <Listbox value={selectedValue} onChange={handleChange} disabled={!selected} invalid={invalid}>
      <ListboxButton as={Fragment}>
        <button
          type='button'
          className='jfDropdown jfDropdown--button'
          aria-labelledby={hasSeparateLabel ? [labelId, selectedId].join(' ') : selectedId}
          aria-describedby={describedBy}
          onKeyDown={handleTriggerKeyDown}
        >
          {hasSeparateLabel && <span id={labelId} className='sr-only'>{ariaLabel}</span>}
          <span id={selectedId}>{selectedLabel}</span>
        </button>
      </ListboxButton>
      <ListboxOptions
        className='jfDropdown-options'
        anchor={{ to: 'bottom start', gap: 4, padding: anchorPadding }}
        modal={false}
        aria-invalid={invalid || undefined}
      >
        {options.map(option => (
          <ListboxOption
            className='jfDropdown-option'
            key={option.key}
            value={getOptionValue(option)}
            disabled={option.props.disabled}
          >
            {option.props.children}
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  );
};

Dropdown.propTypes = {
  children: node.isRequired,
  value: oneOfType([string, number]),
  onChange: func,
  ariaLabel: string,
  invalid: bool,
  describedBy: string,
  anchorPadding: number
};

export default Dropdown;
