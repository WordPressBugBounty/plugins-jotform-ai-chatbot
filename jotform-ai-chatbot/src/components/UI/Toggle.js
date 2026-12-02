import React from 'react';
import { bool, func, string } from 'prop-types';

import '../../styles/toggle.scss';

const Toggle = ({
  checked, onChange, ariaLabel, describedBy, disabled = false
}) => (
  <label className='chatbot-toggle'>
    <input
      className='chatbot-toggle--input sr-only'
      type='checkbox'
      role='switch'
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      checked={checked}
      onChange={onChange}
      disabled={disabled}
    />
    <span className='chatbot-toggle--slider' aria-hidden='true' />
  </label>
);

Toggle.propTypes = {
  checked: bool.isRequired,
  onChange: func.isRequired,
  ariaLabel: string.isRequired,
  describedBy: string,
  disabled: bool
};

export default Toggle;
