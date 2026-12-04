import React, { useEffect, useRef, useState } from 'react';
import {
  array, bool, func, node
} from 'prop-types';

import '../../styles/knowledge-base.scss';

import { ALL_TEXTS, TRAIN_TYPES } from '../../constants';
import Button from '../UI/Button';
import { IconMessagePlusFilled, IconPlusSquareFilled } from '../UI/Icon';
import InfoBox from './InfoBox';
import MaterialEditor from './MaterialEditor';
import MaterialList from './MaterialList';
import MaterialSearch from './MaterialSearch';
import MaterialSelection from './MaterialSelection';

const OVERVIEW_HEADER = {
  name: ALL_TEXTS.KNOWLEDGE_BASE,
  desc: ALL_TEXTS.KNOWLEDGE_BASE_DESCRIPTION,
  icon: <IconMessagePlusFilled />
};

const KnowledgeBase = ({
  materials, isLoadingMaterials, handleAdd, handleEdit, handleDelete, autoTrainingControl, autoTrainingUrls
}) => {
  const [{ filter, editor, shouldFocus }, setNavigation] = useState({ filter: 'ALL', editor: null });
  const [searchText, setSearchText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const headingRef = useRef(null);
  const removingId = useRef(null);
  const isUnanswered = filter === 'QA_ACTION_REQUIRED';
  const sourceType = isUnanswered ? 'QA' : filter;
  const isOverview = filter === 'ALL' && !searchText.trim();
  const showAutoTraining = isOverview && Boolean(autoTrainingControl);
  const editingMaterial = editor?.id ? materials.find(material => material.uuid === editor.id) : undefined;
  const header = TRAIN_TYPES[editor?.type ?? sourceType] ?? OVERVIEW_HEADER;

  useEffect(() => {
    if (shouldFocus) headingRef.current?.focus();
  }, [filter, editor, shouldFocus]);

  useEffect(() => {
    if (!removingId.current || materials.some(material => material.uuid === removingId.current)) return;
    removingId.current = null;
    if (document.activeElement === document.body) headingRef.current?.focus();
  }, [materials]);

  const removeMaterial = async id => {
    removingId.current = id;
    setDeleteError('');
    try {
      const result = await handleDelete?.(id);
      if (result !== null && result !== false) return;
    } catch {
      // Keep the error visible if the removal fails.
    }
    if (removingId.current === id) removingId.current = null;
    setDeleteError(ALL_TEXTS.AN_ERROR_OCCURED);
  };

  const openEditor = (type, id) => {
    setNavigation({ filter, editor: { type, id }, shouldFocus: true });
  };

  const openSource = (type, hasEntries) => {
    if (hasEntries) {
      setNavigation({ filter: type, editor: null, shouldFocus: true });
    } else {
      openEditor(type);
    }
  };

  const handleBack = () => {
    if (editor) {
      setNavigation({ filter, editor: null, shouldFocus: true });
      return;
    }
    setSearchText('');
    setNavigation({ filter: 'ALL', editor: null, shouldFocus: true });
  };

  const handleSaved = () => {
    setNavigation(current => {
      if (current.editor !== editor) return current;
      return {
        filter: current.filter === 'ALL' && !editor.id ? editor.type : current.filter,
        editor: null,
        shouldFocus: true
      };
    });
  };

  return (
    <div className='jfKnowledgeBase'>
      <InfoBox
        {...header}
        headingRef={headingRef}
        handleBack={editor || filter !== 'ALL' ? handleBack : undefined}
      />
      {editor ? (
        <MaterialEditor
          materialType={editor.type}
          editingMaterialID={editor.id}
          editingMaterial={editingMaterial}
          onSaved={handleSaved}
          handleAdd={handleAdd}
          handleEdit={handleEdit}
        />
      ) : (
        <>
          {showAutoTraining && autoTrainingControl}
          {filter !== 'ALL' && (
            <Button
              startIcon={<IconPlusSquareFilled />}
              onClick={() => openEditor(sourceType)}
              disabled={isLoadingMaterials || isUnanswered}
              fullWidth
            >
              {ALL_TEXTS.ADD_NEW_KNOWLEDGE}
            </Button>
          )}
          {!showAutoTraining && <div className='knowledge-divider' />}
          <MaterialSearch
            filter={filter}
            searchText={searchText}
            onFilterChange={value => setNavigation({ filter: value, editor: null })}
            onSearchChange={setSearchText}
          />
          {isLoadingMaterials && (
            <div className='knowledge-base-loading-wrapper' role='status' aria-label={ALL_TEXTS.LOADING}>
              <div className='create-page-loading--spinner small' />
            </div>
          )}
          {!isLoadingMaterials && isOverview && (
            <MaterialSelection materials={materials} onSelect={openSource} />
          )}
          <p role='alert' className={deleteError ? 'jfMaterialEditor--error-message' : 'sr-only'}>
            {deleteError}
          </p>
          {!isLoadingMaterials && !isOverview && (
            <MaterialList
              materials={materials}
              autoTrainingUrls={autoTrainingUrls}
              materialTypeFilter={sourceType}
              materialStatusFilter={isUnanswered ? 'ACTION_REQUIRED' : ''}
              searchText={searchText}
              onEditClick={(id, type) => openEditor(type, id)}
              onDeleteClick={removeMaterial}
            />
          )}
        </>
      )}
    </div>
  );
};

export default KnowledgeBase;

KnowledgeBase.propTypes = {
  materials: array.isRequired,
  isLoadingMaterials: bool,
  handleAdd: func,
  handleEdit: func,
  handleDelete: func,
  autoTrainingControl: node,
  autoTrainingUrls: array
};
