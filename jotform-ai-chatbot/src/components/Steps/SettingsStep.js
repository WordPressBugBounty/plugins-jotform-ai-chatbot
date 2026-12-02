import React, { Fragment } from 'react';
import { TabGroup, TabPanel, TabPanels } from '@headlessui/react';

import { ALL_TEXTS } from '../../constants';
import { SETTINGS_TABS } from '../../constants/wizard';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS } from '../../store';
import {
  AgentSkills, General, SettingsTab, UpgradePlan, Woocommerce
} from '../Settings';

const SETTINGS_SECTIONS = [
  { id: SETTINGS_TABS.GENERAL, label: ALL_TEXTS.GENERAL, Panel: General },
  { id: SETTINGS_TABS.WOOCOMMERCE, label: ALL_TEXTS.WOO_COMMERCE, Panel: Woocommerce }
];

const LEGACY_SETTINGS_SECTIONS = {
  [SETTINGS_TABS.AGENT_SKILLS]: { id: SETTINGS_TABS.AGENT_SKILLS, label: ALL_TEXTS.AGENT_SKILLS, Panel: AgentSkills },
  [SETTINGS_TABS.UPGRADE_PLAN]: { id: SETTINGS_TABS.UPGRADE_PLAN, label: ALL_TEXTS.UPGRADE_PLAN, Panel: UpgradePlan }
};

const SettingsStep = () => {
  const { dispatch, state: { activeSettingsTab } } = useWizard();
  const legacySection = LEGACY_SETTINGS_SECTIONS[activeSettingsTab];
  const sections = legacySection ? [...SETTINGS_SECTIONS, legacySection] : SETTINGS_SECTIONS;
  const selectedIndex = Math.max(0, sections.findIndex(({ id }) => id === activeSettingsTab));

  return (
    <TabGroup
      className='jfpContent-wrapper--settings'
      selectedIndex={selectedIndex}
      onChange={index => dispatch(ACTION_CREATORS.setActiveSettingsTab(sections[index].id))}
      vertical
      manual
    >
      <SettingsTab sections={sections} />
      <TabPanels as={Fragment}>
        {sections.map(({ id, Panel }) => (
          <TabPanel key={id} className='jfpContent-wrapper--settings-options'>
            <Panel />
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  );
};

export default SettingsStep;
