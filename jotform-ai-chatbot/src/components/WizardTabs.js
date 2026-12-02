import React, { Fragment } from 'react';
import { TabGroup, TabPanel, TabPanels } from '@headlessui/react';
import { node } from 'prop-types';

import { ALL_TEXTS, TAB_STEPS } from '../constants';
import { useWizard } from '../hooks';
import { ACTION_CREATORS } from '../store';
import { setStepAsQueryParam } from '../utils';
import Tab, { TabList } from './UI/Tab';

const WizardTabs = ({ children }) => {
  const { state, dispatch } = useWizard();
  const { step } = state;
  const selectedIndex = TAB_STEPS.findIndex(({ name }) => name === step);

  const handleTabChange = (index) => {
    const { name } = TAB_STEPS[index];
    dispatch(ACTION_CREATORS.setStep(name));
    setStepAsQueryParam(name);
  };

  return (
    <TabGroup as={Fragment} selectedIndex={selectedIndex} onChange={handleTabChange} manual>
      <div className='jfpContent-wrapper--main-tabs'>
        <TabList className='jfpContent-wrapper--main-tabs-container' aria-label={ALL_TEXTS.CHATBOT_EDITOR_TABS}>
          <div
            className='jfpContent-wrapper--main-tabs-toggle'
            style={{ transform: `translateX(${selectedIndex * 100}%) translateY(-50%)` }}
            aria-hidden='true'
          />
          {TAB_STEPS.map(({ label, name }) => (
            <Tab key={name} className='jfpContent-wrapper--main-tabs-button'>
              {label}
            </Tab>
          ))}
        </TabList>
      </div>
      <TabPanels as={Fragment}>
        {TAB_STEPS.map(({ name }) => (
          <TabPanel key={name} className='jfpContent-wrapper--main-tabpanel'>
            {name === step && children}
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  );
};

WizardTabs.propTypes = {
  children: node.isRequired
};

export default WizardTabs;
