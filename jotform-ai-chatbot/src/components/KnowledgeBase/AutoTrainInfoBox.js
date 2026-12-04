import React, { useId } from 'react';
import { array } from 'prop-types';

import { ALL_TEXTS } from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import TrainingContentControls from '../TrainingContentControls';
import { IconAIColor } from '../UI/Icon';
import Toggle from '../UI/Toggle';

const AutoTrainInfoBox = ({ trainingSources }) => {
  const descriptionId = useId();
  const { state, dispatch } = useWizard();
  const {
    previewAgentId, platformSettings, autoTrainingRequest, autoTrainingErrorAgentId
  } = state;
  const savedPreference = platformSettings.PLATFORM_AUTO_TRAINING;
  const setting = savedPreference?.agentId === previewAgentId ? savedPreference : null;
  const enabled = setting?.enabled !== false;
  const selection = { scope: setting?.scope ?? 'all', ids: setting?.ids ?? [] };

  const unavailable = !previewAgentId || Boolean(autoTrainingRequest);
  const toggle = (
    <Toggle
      ariaLabel={ALL_TEXTS.AUTO_TRAINED_KNOWLEDGE}
      describedBy={descriptionId}
      checked={enabled}
      ariaDisabled={unavailable}
      onChange={event => dispatch(ACTION_CREATORS.saveAutoTraining(previewAgentId, event.currentTarget.checked))}
    />
  );

  return (
    <div className='trained-knowledge'>
      <div className='trained-knowledge-copy'>
        <div className='trained-knowledge-content'>
          <div className='trained-knowledge-content-icon' aria-hidden='true'>
            <IconAIColor />
          </div>
          <h3 className='trained-knowledge-content-title'>{ALL_TEXTS.AUTO_TRAINED_KNOWLEDGE}</h3>
          {toggle}
        </div>
        <p id={descriptionId} className='trained-knowledge-desc'>
          {ALL_TEXTS.YOUR_AI_CHATBOT_IS_AUTOMATICALLY_TRAINED}
        </p>
        {autoTrainingErrorAgentId && autoTrainingErrorAgentId === previewAgentId && (
          <p className='trained-knowledge-error' role='alert'>{ALL_TEXTS.AUTO_TRAINING_SAVE_ERROR}</p>
        )}
      </div>
      <TrainingContentControls
        training={{
          sources: trainingSources,
          selection,
          setSelection: next => waitForRequest(dispatch, ACTION_CREATORS.saveAutoTraining(previewAgentId, enabled, next))
        }}
        enabled={enabled}
        unavailable={unavailable}
        outlineManage
      />
    </div>
  );
};

AutoTrainInfoBox.propTypes = { trainingSources: array };

export default AutoTrainInfoBox;
