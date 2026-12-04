import React, {
  useId, useLayoutEffect, useRef, useState
} from 'react';
import {
  bool, func, object, string
} from 'prop-types';

import { ALL_TEXTS, TRAIN_TYPES } from '../../../constants';
import { addHttpsPrefix, getNonValidInputs } from '../../../utils';
import Button from '../../UI/Button.js';
import Input from '../../UI/Input.js';
import LabelWrapperItem from '../LabelWrapperItem.js';

const URLInput = ({
  handleSave,
  isLoading,
  setErrorMsg,
  errorId,
  editingMaterial
}) => {
  const formId = useId();
  const titleId = `${formId}-title`;
  const urlId = `${formId}-url`;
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
    if (name === 'url') {
      setInvalidSubmitCount(0);
      setErrorMsg('');
    }
  };
  const isEditingMode = !!editingMaterial;

  const validateAndSend = () => {
    if (isLoading) return;
    const inputValue = inputRef.current.value.trim();
    const url = inputValue ? addHttpsPrefix(inputValue) : '';
    const isValid = getNonValidInputs(url, 'url').length === 0;
    if (!isValid) {
      setErrorMsg(inputValue ? ALL_TEXTS.INVALID_URL : ALL_TEXTS.FIELD_REQUIRED);
      setInvalidSubmitCount(count => count + 1);
      return;
    }
    setInvalidSubmitCount(0);
    handleSave({
      type: 'URL',
      ...changedMaterialData,
      ...(isEditingMode && { status: editingMaterial?.status === 'ACTION_REQUIRED' ? 'PROCESSED' : editingMaterial?.status })
    });
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      validateAndSend();
    }
  };

  return (
    <div className='jfMaterialEditor--container'>
      <div className='jfMaterialEditor--inner'>
        <div className='crawl-url'>
          <div className='crawl-url-container'>
            {isEditingMode && (
              <LabelWrapperItem heading={ALL_TEXTS.MATERIAL_TITLE} fieldId={titleId} customClass='p-0'>
                <Input
                  id={titleId}
                  name='title'
                  onChange={handleMaterialDataChange}
                  defaultValue={editingMaterial?.title || TRAIN_TYPES.URL.name}
                />
              </LabelWrapperItem>
            )}

            <LabelWrapperItem
              heading={ALL_TEXTS.ENTER_A_URL}
              desc={ALL_TEXTS.PROVIDE_A_URL_FOR_YOUR_CHATBOT_TO_ANALYZE}
              fieldId={urlId}
            >
              <div className='crawl-url-input-container'>
                <Input
                  id={urlId}
                  name='url'
                  required
                  aria-invalid={isInvalid || undefined}
                  aria-describedby={[`${urlId}-description`, isInvalid && errorId].filter(Boolean).join(' ')}
                  onChange={handleMaterialDataChange}
                  className='crawl-url-input'
                  size='large'
                  placeholder='example.com'
                  onKeyDown={handleKeyDown}
                  defaultValue={editingMaterial?.meta?.url?.replace(/^https?:\/\//, '')}
                  prefix={{
                    as: 'span',
                    text: 'https://'
                  }}
                  inputMode='url'
                  ref={inputRef}
                />
              </div>
            </LabelWrapperItem>
          </div>
        </div>
      </div>
      <div className='jfMaterialEditor--footer'>
        <Button
          size='medium'
          // colorStyle='default'
          loader={isLoading}
          onClick={validateAndSend}
        >
          {ALL_TEXTS.CRAWL}
        </Button>
      </div>
    </div>
  );
};

URLInput.propTypes = {
  handleSave: func.isRequired,
  isLoading: bool,
  setErrorMsg: func.isRequired,
  errorId: string.isRequired,
  editingMaterial: object
};

export default URLInput;
