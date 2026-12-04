import React, { useDeferredValue, useMemo } from 'react';
import { array, func, string } from 'prop-types';

import NoResultImg from '../../assets/svg/material-no-result.svg';
import { ALL_TEXTS, DYNAMIC_TEXTS, TRAIN_TYPES } from '../../constants';
import { buildSearchText, scoreItem, tokenizeQuery } from '../../utils';
import MaterialListItem from './MaterialListItem';

// Crawled material URLs may omit the trailing slash in WordPress permalinks.
const normalizeTrainingURL = value => {
  try {
    const url = new URL(value);
    url.pathname = url.pathname.replace(/\/+$/, '');
    url.hash = '';
    return url.href;
  } catch {
    return null;
  }
};

// Tighter, size-independent threshold (and/or keep top-k)
const filterMaterials = (
  materials,
  searchText,
  materialStatusFilter,
  selectedMaterial = 'ALL'
) => {
  const q = (searchText || '').trim();
  const base = materials
    .filter(m => (selectedMaterial === 'ALL' ? Object.hasOwn(TRAIN_TYPES, m.type) : m.type === selectedMaterial))
    .filter(m => (!materialStatusFilter || m.status === materialStatusFilter));

  // Empty query → return all (sorted by title, or your default)
  if (!q.length) {
    return base
      .map(m => ({ ...m, fuzzyScore: 1 }))
      .sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  }

  const qTerms = tokenizeQuery(q);
  if (!qTerms.length) return [];

  // Score
  const scored = base.map(m => {
    const { hits, titleHits, score } = scoreItem(qTerms, buildSearchText(m));
    return {
      ...m, fuzzyScore: score, _hits: hits, _titleHits: titleHits
    };
  });

  // Require at least one term hit (pre-filter), then rank
  const candidates = scored
    .filter(m => m._hits > 0)
    .sort((a, b) => {
      // sort by score, then more term hits, then more title hits, then title asc
      if (b.fuzzyScore !== a.fuzzyScore) return b.fuzzyScore - a.fuzzyScore;
      if (b._hits !== a._hits) return b._hits - a._hits;
      if (b._titleHits !== a._titleHits) return b._titleHits - a._titleHits;
      return (a.title || '').localeCompare(b.title || '');
    });

  // Threshold & top-K (keeps list tidy)
  const THRESHOLD = 0.35; // tweakable
  const K = 10;

  const strong = candidates.filter(m => m.fuzzyScore >= THRESHOLD).slice(0, K);

  // If nothing is strong, return top-K anyway (so the UI shows *something*).
  return (strong.length ? strong : candidates.slice(0, K))
    .map(({
      _hits, _titleHits, ...rest
    }) => rest);
};

const MaterialList = ({
  materials,
  autoTrainingUrls = [],
  materialTypeFilter,
  materialStatusFilter,
  searchText,
  onEditClick,
  onDeleteClick
}) => {
  const autoTrainingURLSet = new Set(autoTrainingUrls.map(normalizeTrainingURL).filter(Boolean));
  const deferredSearch = useDeferredValue(searchText);
  const filteredMaterials = useMemo(() => (
    filterMaterials(materials, deferredSearch, materialStatusFilter, materialTypeFilter)
  ), [materials, deferredSearch, materialStatusFilter, materialTypeFilter]);

  return (
    <div className='jfMaterialList'>
      <p className='sr-only' role='status'>{DYNAMIC_TEXTS.KNOWLEDGE_RESULT_COUNT(filteredMaterials.length)}</p>
      {filteredMaterials.map(material => (
        <MaterialListItem
          key={material.uuid}
          material={material}
          isAutoTraining={material.type === 'URL' && autoTrainingURLSet.has(normalizeTrainingURL(material.meta?.url))}
          onEditClick={onEditClick}
          onDeleteClick={onDeleteClick}
        />
      ))}
      {filteredMaterials.length === 0 && (
        <div className='jfMaterialList--no-result'>
          <div className='jfMaterialList--no-result-icon'><NoResultImg aria-hidden='true' /></div>
          <div className='jfMaterialList--no-result-content'>
            <h3 className='jfMaterialList--no-result-content-title'>{ALL_TEXTS.KNOWLEDGE_NO_RESULTS}</h3>
            <p className='jfMaterialList--no-result-content-desc'>{ALL_TEXTS.KNOWLEDGE_NO_RESULTS_DESCRIPTION}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaterialList;

MaterialList.propTypes = {
  materials: array.isRequired,
  autoTrainingUrls: array,
  materialTypeFilter: string.isRequired,
  materialStatusFilter: string.isRequired,
  searchText: string.isRequired,
  onEditClick: func.isRequired,
  onDeleteClick: func
};
