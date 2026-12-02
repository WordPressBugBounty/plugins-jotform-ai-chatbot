import React from 'react';
import {
  bool, func, string
} from 'prop-types';

import '../../styles/agent-radio.scss';

const AgentRadio = ({
  checked, label, description, onChange, avatarImage, ...props
}) => (
  <label className='jfRadio'>
    <span className='jfRadio--checkmark'>
      <input
        type='radio'
        aria-label={label}
        checked={checked}
        onChange={onChange}
        {...props}
      />
      <span className='jfRadio--checkmark-inner' />
    </span>
    <img className='jfRadio--avatar-image' src={avatarImage} alt='' width='38px' />
    <span className='jfRadio--text-wrapper'>
      <span className='jfRadio--label'>{label}</span>
      <span className='jfRadio--description'>{description}</span>
    </span>
  </label>
);

AgentRadio.propTypes = {
  checked: bool.isRequired,
  label: string.isRequired,
  description: string.isRequired,
  onChange: func.isRequired,
  avatarImage: string.isRequired
};

export default AgentRadio;
