import React, { useEffect } from 'react';

import { saveInstallment } from '../../api';
import { ALL_TEXTS } from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import { toCamelCase } from '../../utils';
import { KnowledgeBase } from '../KnowledgeBase';

const KnowledgeStep = () => {
  const { state, dispatch } = useWizard();

  const {
    step,
    materials,
    previewAgentId,
    materialsLoading,
    platformSettings: { PROVIDER_API_URL, PROVIDER_API_KEY }
  } = state;

  useEffect(() => {
    if (materials.length > 0) return;
    dispatch(ACTION_CREATORS.loadMaterials(previewAgentId, PROVIDER_API_KEY));
  }, []);

  useEffect(() => {
    saveInstallment(`${toCamelCase(step)}Step`);
  }, []);

  const handleAdd = newMaterial => waitForRequest(
    dispatch,
    ACTION_CREATORS.addMaterial(previewAgentId, newMaterial, PROVIDER_API_KEY)
  );

  const handleEdit = (materialId, updatedMaterialData) => waitForRequest(
    dispatch,
    ACTION_CREATORS.editMaterial(previewAgentId, materialId, updatedMaterialData, PROVIDER_API_KEY)
  );

  const handleDelete = materialId => {
    dispatch(ACTION_CREATORS.removeMaterial(previewAgentId, materialId, PROVIDER_API_KEY));
  };

  const handleBulkDelete = materialIds => {
    dispatch(ACTION_CREATORS.removeMaterials(previewAgentId, materialIds, PROVIDER_API_KEY));
  };

  return (
    <>
      <div className='jfpContent-wrapper--knowledge' data-js='knowledge-scroll-container'>
        <h2 className='sr-only'>{ALL_TEXTS.KNOWLEDGE_BASE}</h2>
        <KnowledgeBase
          materials={materials}
          isLoadingMaterials={materialsLoading}
          requestBaseURL={PROVIDER_API_URL}
          handleAdd={handleAdd}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
          handleBulkDelete={handleBulkDelete}
        />
      </div>
    </>
  );
};

export default KnowledgeStep;
