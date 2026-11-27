import React, { useEffect, useRef, useState } from 'react';
import { array, bool, func } from 'prop-types';

import '../../styles/knowledge-base.scss';

import { ALL_TEXTS, TRAIN_TYPES } from '../../constants';
import Button from '../UI/Button';
import { IconMessagePlusFilled, IconPlusSquareFilled } from '../UI/Icon';
import AutoTrainInfoBox from './AutoTrainInfoBox';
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
  materials, isLoadingMaterials, handleAdd, handleEdit, handleDelete
}) => {
  const [{ filter, editor }, setNavigation] = useState({ filter: 'ALL', editor: null });
  const [searchText, setSearchText] = useState('');
  const headingRef = useRef(null);
  const focusHeading = useRef(false);
  const isUnanswered = filter === 'QA_ACTION_REQUIRED';
  const sourceType = isUnanswered ? 'QA' : filter;
  const isOverview = filter === 'ALL' && !searchText.trim();
  const editingMaterial = editor?.id ? materials.find(material => material.uuid === editor.id) : undefined;
  const header = TRAIN_TYPES[editor?.type ?? sourceType] ?? OVERVIEW_HEADER;

  useEffect(() => {
    if (focusHeading.current) {
      headingRef.current?.focus();
      focusHeading.current = false;
    }
  }, [filter, editor]);

  const openEditor = (type, id) => {
    focusHeading.current = true;
    setNavigation({ filter, editor: { type, id } });
  };

  const openSource = (type, hasEntries) => {
    if (hasEntries) {
      focusHeading.current = true;
      setNavigation({ filter: type, editor: null });
    } else {
      openEditor(type);
    }
  };

  const handleBack = () => {
    focusHeading.current = true;
    if (editor) {
      setNavigation({ filter, editor: null });
      return;
    }
    setSearchText('');
    setNavigation({ filter: 'ALL', editor: null });
  };

  const handleSaved = () => {
    setNavigation(current => {
      if (current.editor !== editor) return current;
      return {
        filter: current.filter === 'ALL' && !editor.id ? editor.type : current.filter,
        editor: null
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
          {isOverview && !isLoadingMaterials && materials.length > 0 && <AutoTrainInfoBox />}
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
          <div className='knowledge-divider' />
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
          {!isLoadingMaterials && !isOverview && (
            <MaterialList
              materials={materials}
              materialTypeFilter={sourceType}
              materialStatusFilter={isUnanswered ? 'ACTION_REQUIRED' : ''}
              searchText={searchText}
              onEditClick={(id, type) => openEditor(type, id)}
              onDeleteClick={handleDelete}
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
  handleDelete: func
};
