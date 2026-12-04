import React, { useId } from 'react';
import { bool, func } from 'prop-types';

import { ALL_TEXTS } from '../../constants';
import TrainingContentControls, { trainingPropType } from '../TrainingContentControls';
import Toggle from '../UI/Toggle';

const SetupAutoTraining = ({ training, enabled, onEnabledChange }) => {
  const descriptionId = useId();

  return (
    <TrainingContentControls
      training={training}
      enabled={enabled}
      descriptionId={descriptionId}
      toggle={(
        <div className='training-controls--label'>
          <span>{ALL_TEXTS.TRAINING_AUTO_TRAIN}</span>
          <Toggle
            ariaLabel={ALL_TEXTS.TRAINING_AUTO_TRAIN}
            describedBy={descriptionId}
            checked={enabled}
            onChange={event => onEnabledChange(event.currentTarget.checked)}
          />
        </div>
      )}
    />
  );
};

SetupAutoTraining.propTypes = {
  training: trainingPropType.isRequired,
  enabled: bool.isRequired,
  onEnabledChange: func.isRequired
};

export default SetupAutoTraining;
