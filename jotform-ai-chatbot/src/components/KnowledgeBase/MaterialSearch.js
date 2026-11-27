import React from 'react';
import { func, string } from 'prop-types';

import { ALL_TEXTS, TRAIN_TYPES } from '../../constants';
import Dropdown from '../UI/Dropdown';
import { IconEyeFilled, IconMagnifyingGlass } from '../UI/Icon';
import Input from '../UI/Input';

const FILTER_OPTIONS = [
  { value: 'ALL', label: ALL_TEXTS.SEE_ALL, icon: <IconEyeFilled /> },
  ...Object.entries(TRAIN_TYPES).map(([value, { name, icon }]) => ({ value, label: name, icon })),
  { value: 'QA_ACTION_REQUIRED', label: ALL_TEXTS.UNANSWERED_QA, icon: TRAIN_TYPES.QA.icon }
];

const MaterialSearch = ({
  filter, searchText, onFilterChange, onSearchChange
}) => (
  <div className='knowledge-filter-container'>
    <Input
      placeholder={ALL_TEXTS.SEARCH}
      aria-label={ALL_TEXTS.SEARCH}
      value={searchText}
      onChange={event => onSearchChange(event.target.value)}
      prefix={{
        as: 'span',
        icon: <IconMagnifyingGlass aria-hidden='true' />
      }}
    />
    <div className='knowledge-filter-dropdown'>
      <Dropdown ariaLabel={ALL_TEXTS.FILTER_BY_SOURCE} value={filter} onChange={onFilterChange}>
        {FILTER_OPTIONS.map(({ value, label, icon }) => (
          <option key={value} value={value}>
            <span className='knowledge-filter-option'>
              <span className='knowledge-filter-icon' aria-hidden='true'>{icon}</span>
              {label}
            </span>
          </option>
        ))}
      </Dropdown>
    </div>
  </div>
);

MaterialSearch.propTypes = {
  filter: string.isRequired,
  searchText: string.isRequired,
  onFilterChange: func.isRequired,
  onSearchChange: func.isRequired
};

export default MaterialSearch;
