import React, { forwardRef, useId } from 'react';
import { arrayOf, shape, string } from 'prop-types';

import { ALL_TEXTS } from '../../constants';
import Button from '../UI/Button';
import Tab, { TabList } from '../UI/Tab';

const SettingsTabButton = forwardRef((props, ref) => (
  <Button {...props} buttonRef={ref} colorStyle='secondary' variant='ghost' fullWidth />
));

SettingsTabButton.displayName = 'SettingsTabButton';

const SettingsTab = ({ sections }) => {
  const titleId = useId();

  return (
    <div className='jfpContent-wrapper--settings-panel'>
      <div className='jfpContent-wrapper--settings-panel-title'>
        <h2 id={titleId} className='jfpContent-wrapper--settings-panel-title-content'>{ALL_TEXTS.SETTINGS}</h2>
      </div>
      <TabList as='ul' aria-labelledby={titleId}>
        {sections.map(({ id, label }) => (
          <li key={id} role='presentation' className='jfpContent-wrapper--settings-panel-btn'>
            <Tab as={SettingsTabButton}>
              {label}
            </Tab>
          </li>
        ))}
      </TabList>
    </div>
  );
};

SettingsTab.propTypes = {
  sections: arrayOf(shape({ id: string.isRequired, label: string.isRequired })).isRequired
};

export default SettingsTab;
