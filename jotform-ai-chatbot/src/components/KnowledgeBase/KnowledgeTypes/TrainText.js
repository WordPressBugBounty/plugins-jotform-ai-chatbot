import React, {
  useId, useLayoutEffect, useRef, useState
} from 'react';
import { bool, func, object } from 'prop-types';

import { ALL_TEXTS, TRAIN_TYPES } from '../../../constants';
import Button from '../../UI/Button.js';
import Input from '../../UI/Input.js';
import Textarea from '../../UI/Textarea.js';
import LabelWrapperItem from '../LabelWrapperItem.js';

const TrainText = ({
  handleSave,
  isLoading,
  editingMaterial
}) => {
  const formId = useId();
  const titleId = `${formId}-title`;
  const dataId = `${formId}-data`;
  const inputRef = useRef(null);
  const [invalidSubmitCount, setInvalidSubmitCount] = useState(0);
  const isInvalid = invalidSubmitCount > 0;
  const [changedMaterialData, setChangedMaterialData] = useState({});

  useLayoutEffect(() => {
    if (invalidSubmitCount > 0) inputRef.current?.focus();
  }, [invalidSubmitCount]);

  const handleMaterialDataChange = e => {
    const { name, value } = e.target;
    setChangedMaterialData({ ...changedMaterialData, [name]: value });
    if (name === 'data') setInvalidSubmitCount(0);
  };
  const isEditingMode = !!editingMaterial;

  const validateAndSend = () => {
    if (isLoading) return;
    const isEmpty = !inputRef.current.value.trim();
    if (isEmpty) {
      setInvalidSubmitCount(count => count + 1);
      return;
    }
    setInvalidSubmitCount(0);
    handleSave({
      type: 'TEXT',
      ...changedMaterialData,
      ...(isEditingMode && { status: editingMaterial?.status === 'ACTION_REQUIRED' ? 'PROCESSED' : editingMaterial?.status })
    });
  };

  const inputMaxLength = document.location.href.indexOf('icLimits') > -1 ? 250000 : 10000; // a small hack for our own training data

  return (
    <div className='jfMaterialEditor--container'>
      <div className='jfMaterialEditor--inner'>
        {isEditingMode && (
          <LabelWrapperItem heading={ALL_TEXTS.MATERIAL_TITLE} fieldId={titleId}>
            <Input
              id={titleId}
              name='title'
              onChange={handleMaterialDataChange}
              defaultValue={editingMaterial?.title || TRAIN_TYPES.TEXT.name}
            />
          </LabelWrapperItem>
        )}

        <LabelWrapperItem
          heading={ALL_TEXTS.INFORMATION_FOR_YOUR_CHATBOT}
          desc={ALL_TEXTS.ENTER_ACCURATE_INFO_YOUR_AI_CAN_USE_AS_ANSWERS}
          fieldId={dataId}
        >
          <Textarea
            id={dataId}
            name='data'
            required
            aria-invalid={isInvalid || undefined}
            aria-describedby={[`${dataId}-description`, isInvalid && `${dataId}-error`].filter(Boolean).join(' ')}
            onChange={handleMaterialDataChange}
            size='medium'
            defaultValue={editingMaterial?.data}
            placeholder={ALL_TEXTS.COMPANY_OVERVIEW}
            style={{ height: '140px' }}
            maxLength={inputMaxLength}
            ref={inputRef}
          />
          <p id={`${dataId}-error`} role='alert' className={isInvalid ? 'jfMaterialEditor--field-error' : 'sr-only'}>
            {isInvalid && ALL_TEXTS.FIELD_REQUIRED}
          </p>
        </LabelWrapperItem>

      </div>
      <div className='jfMaterialEditor--footer'>
        <Button
          size='medium'
          colorStyle='success'
          loader={isLoading}
          onClick={validateAndSend}
        >
          {ALL_TEXTS.SAVE}
        </Button>
      </div>
    </div>
  );
};

TrainText.propTypes = {
  handleSave: func.isRequired,
  isLoading: bool,
  editingMaterial: object
};
export default TrainText;
