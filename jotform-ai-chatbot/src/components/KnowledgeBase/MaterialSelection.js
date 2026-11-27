import React from 'react';
import { array, func } from 'prop-types';

import { DYNAMIC_TEXTS, TRAIN_TYPES } from '../../constants';
import { IconAngleRightCircleFilled } from '../UI/Icon';

const getSourceCount = (type, materials) => {
  if (type === 'QA') {
    const unanswered = materials.filter(material => material.status === 'ACTION_REQUIRED').length;
    const answered = materials.length - unanswered;
    return [
      answered && DYNAMIC_TEXTS.KNOWLEDGE_SOURCE_COUNT.QA(answered),
      unanswered && DYNAMIC_TEXTS.UNANSWERED_QUESTIONS(unanswered)
    ].filter(Boolean).join(' · ');
  }

  const count = DYNAMIC_TEXTS.KNOWLEDGE_SOURCE_COUNT[type](materials.length);
  if (type !== 'URL') return count;

  const subpages = materials.reduce((total, material) => total + (material.groupMaterials?.length || 0), 0);
  return subpages ? [count, DYNAMIC_TEXTS.KNOWLEDGE_SUBPAGES(subpages)].join(', ') : count;
};

const MaterialSelection = ({ materials, onSelect }) => (
  <ul className='knowledge-container'>
    {Object.entries(TRAIN_TYPES).map(([type, source]) => {
      const entries = materials.filter(material => material.type === type);
      const hasEntries = entries.length > 0;
      return (
        <li key={type}>
          <button
            type='button'
            className='knowledge-item'
            data-item={source.iconClassName}
            onClick={() => onSelect(type, hasEntries)}
          >
            <span className='knowledge-icon' aria-hidden='true'>{source.icon}</span>
            <span className='knowledge-content'>
              <span className='knowledge-title'>{source.name}</span>
              {hasEntries ? (
                <span className='knowledge-count'>{getSourceCount(type, entries)}</span>
              ) : (
                <span className='knowledge-desc'>{source.desc}</span>
              )}
            </span>
            <IconAngleRightCircleFilled className='knowledge-right' aria-hidden='true' />
          </button>
        </li>
      );
    })}
  </ul>
);

MaterialSelection.propTypes = {
  materials: array.isRequired,
  onSelect: func.isRequired
};

export default MaterialSelection;
