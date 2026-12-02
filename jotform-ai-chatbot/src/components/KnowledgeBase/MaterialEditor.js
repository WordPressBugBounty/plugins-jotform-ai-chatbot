import React, { useId, useState } from 'react';
import get from 'lodash/get';
import isEmpty from 'lodash/isEmpty';
import { func, object, string } from 'prop-types';

import '../../styles/material-editor.scss';

import { ALL_TEXTS } from '../../constants';
import {
  QuestionAnswer, TrainText, UploadDocument, URLInput
} from './KnowledgeTypes/index.js';

const MaterialEditor = ({
  materialType,
  onSaved,
  handleAdd,
  handleEdit,
  editingMaterialID,
  editingMaterial
}) => {
  const errorId = useId();
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const editorType = materialType || editingMaterial?.type;

  if (!editorType) return null;

  const handleSave = async payload => {
    if (isSaving) return;
    setErrorMsg('');
    const { status, type, ...payloadData } = payload;
    if (editingMaterialID && isEmpty(payloadData)) {
      onSaved();
      return;
    }

    setIsSaving(true);
    try {
      const result = editingMaterialID ? await handleEdit(editingMaterialID, payload) : await handleAdd(payload);
      if (result === null) {
        setErrorMsg(ALL_TEXTS.AN_ERROR_OCCURED);
      } else {
        onSaved();
      }
    } catch {
      setErrorMsg(ALL_TEXTS.AN_ERROR_OCCURED);
    } finally {
      setIsSaving(false);
    }
  };

  const TRAIN_COMPONENTS = {
    QA: {
      component: <QuestionAnswer {...{ isLoading: isSaving, handleSave, editingMaterial }} />
    },
    URL: {
      component: <URLInput
        {...{
          setErrorMsg, errorId, isLoading: isSaving, handleSave, editingMaterial
        }}
      />
    },
    TEXT: {
      component: <TrainText {...{ isLoading: isSaving, handleSave, editingMaterial }} />
    },
    DOCUMENT: {
      component: <UploadDocument
        {...{
          isLoading: isSaving, handleSave, setErrorMsg, errorId, editingMaterial
        }}
      />
    }
  };

  const { component } = get(TRAIN_COMPONENTS, editorType, null);

  return (
    <div className='jfMaterialEditor'>
      {component}
      <p id={errorId} role='alert' className={errorMsg ? 'jfMaterialEditor--error-message' : 'sr-only'}>
        {errorMsg}
      </p>
    </div>
  );
};

MaterialEditor.propTypes = {
  materialType: string.isRequired,
  onSaved: func.isRequired,
  handleAdd: func.isRequired,
  handleEdit: func.isRequired,
  editingMaterialID: string,
  editingMaterial: object
};

export default MaterialEditor;
