import React, { Children, isValidElement } from 'react';
import {
  Listbox, ListboxButton, ListboxOption, ListboxOptions
} from '@headlessui/react';
import {
  func, node, number, oneOfType, string
} from 'prop-types';

import '../../styles/dropdown.scss';

const getOptionValue = ({ props }) => String(props.value ?? props.children);

const Dropdown = ({
  children, value = '', onChange = f => f, ariaLabel
}) => {
  const options = Children.toArray(children).filter(option => isValidElement(option) && option.type === 'option');
  const selected = options.find(option => getOptionValue(option) === String(value ?? ''))
    ?? options.find(option => !option.props.disabled);
  const selectedValue = selected ? getOptionValue(selected) : '';
  const handleChange = next => {
    if (next !== selectedValue) onChange(next);
  };

  return (
    <Listbox value={selectedValue} onChange={handleChange} disabled={!selected}>
      <ListboxButton type='button' className='jfDropdown jfDropdown--button' aria-label={ariaLabel}>
        {selected?.props.children ?? ariaLabel}
      </ListboxButton>
      <ListboxOptions className='jfDropdown-options' anchor={{ to: 'bottom start', gap: 4 }} modal={false}>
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
  ariaLabel: string
};

export default Dropdown;
