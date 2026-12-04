import React, { useState } from 'react';
import {
  array, bool, func, node, shape, string
} from 'prop-types';

import { ALL_TEXTS, DYNAMIC_TEXTS } from '../constants';
import TrainingSourcePicker from './Steps/TrainingSourcePicker';
import Button from './UI/Button';

export const trainingPropType = shape({
  sources: array,
  selection: shape({ scope: string.isRequired, ids: array.isRequired }).isRequired,
  setSelection: func.isRequired
});

const TrainingContentControls = ({
  training, enabled, unavailable = false, toggle, descriptionId, outlineManage = false
}) => {
  const {
    sources, selection, setSelection
  } = training;
  const [isManaging, setIsManaging] = useState(false);
  const close = () => setIsManaging(false);

  const summary = selection.scope === 'selected'
    ? DYNAMIC_TEXTS.TRAINING_SELECTED_COUNT(selection.ids.length)
    : ALL_TEXTS.TRAINING_ALL_PUBLIC;

  return (
    <div className='training-controls'>
      <div className='training-controls--actions'>
        {toggle}
        <Button
          colorStyle={outlineManage ? 'primary' : 'secondary'}
          variant={outlineManage ? 'outline' : 'default'}
          size='small'
          aria-haspopup='dialog'
          disabled={!enabled || unavailable}
          onClick={() => setIsManaging(true)}
        >
          {ALL_TEXTS.TRAINING_MANAGE}
        </Button>
      </div>
      <p id={descriptionId} role='status'>{summary}</p>
      {isManaging && (
        <TrainingSourcePicker
          sources={sources}
          selection={selection}
          onClose={close}
          onApply={setSelection}
        />
      )}
    </div>
  );
};

TrainingContentControls.propTypes = {
  training: trainingPropType.isRequired,
  enabled: bool.isRequired,
  unavailable: bool,
  toggle: node,
  descriptionId: string,
  outlineManage: bool
};

export default TrainingContentControls;
