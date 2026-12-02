import React, { useEffect, useState } from 'react';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import PropTypes from 'prop-types';
import { SketchPicker } from 'react-color';

import '../../styles/input-color.scss';

import { DYNAMIC_TEXTS } from '../../constants';
import Input from './Input';

const InputColor = ({ defaultValue = '', label, onChange }) => {
  const [value, setValue] = useState(defaultValue);

  useEffect(() => setValue(defaultValue), [defaultValue]);

  const handleColorPickerChange = (val) => {
    setValue(val.hex);
    onChange(val.hex);
  };

  const handleInputChange = (val) => {
    setValue(val);
    onChange(val);
  };

  return (
    <div className='jfInputColor'>
      <Input aria-label={label} value={value} onChange={(e) => handleInputChange(e.target.value)} />
      <Popover className='jfInputColor--picker'>
        <PopoverButton
          type='button'
          style={{ background: value }}
          aria-label={DYNAMIC_TEXTS.OPEN_COLOR_PICKER_FOR(label)}
        />
        <PopoverPanel
          transition
          anchor='top'
          className='jfInputColor--popover'
        >
          <SketchPicker
            color={value}
            onChange={handleColorPickerChange}
            disableAlpha
          />
        </PopoverPanel>
      </Popover>
    </div>
  );
};

InputColor.propTypes = {
  defaultValue: PropTypes.string,
  label: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired
};

export default InputColor;
