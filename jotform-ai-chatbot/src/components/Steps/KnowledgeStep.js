import React, { useEffect } from 'react';

import { saveInstallment } from '../../api';
import { useWizard } from '../../hooks';
import { useTrainingSources } from '../../hooks/useTrainingSources';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import { toCamelCase } from '../../utils';
import { KnowledgeBase } from '../KnowledgeBase';
import AutoTrainInfoBox from '../KnowledgeBase/AutoTrainInfoBox';

const KnowledgeStep = () => {
  const { state, dispatch } = useWizard();

  const {
    step,
    materials,
    previewAgentId,
    materialsLoading,
    platformSettings: { PROVIDER_API_URL, PROVIDER_API_KEY, PLATFORM_AUTO_TRAINING }
  } = state;

  const { sources } = useTrainingSources();
  const setting = PLATFORM_AUTO_TRAINING?.agentId === previewAgentId ? PLATFORM_AUTO_TRAINING : null;
  const autoTrainingUrls = previewAgentId && setting?.enabled !== false
    ? (sources ?? [])
      .filter(source => setting?.scope !== 'selected' || setting.ids.includes(source.id))
      .map(source => source.url).filter(Boolean)
    : [];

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

  const handleDelete = materialId => waitForRequest(
    dispatch,
    ACTION_CREATORS.removeMaterial(previewAgentId, materialId, PROVIDER_API_KEY)
  );

  const handleBulkDelete = materialIds => {
    dispatch(ACTION_CREATORS.removeMaterials(previewAgentId, materialIds, PROVIDER_API_KEY));
  };

  return (
    <>
      <div className='jfpContent-wrapper--knowledge' data-js='knowledge-scroll-container'>
        <KnowledgeBase
          materials={materials}
          autoTrainingControl={<AutoTrainInfoBox trainingSources={sources ?? undefined} />}
          autoTrainingUrls={autoTrainingUrls}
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
