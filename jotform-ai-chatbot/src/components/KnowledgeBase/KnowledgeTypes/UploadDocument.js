import React, {
  useEffect, useId, useRef, useState
} from 'react';
import {
  bool, func, object, string
} from 'prop-types';

import { ALL_TEXTS, DYNAMIC_TEXTS, TRAIN_TYPES } from '../../../constants';
import Button from '../../UI/Button.js';
import {
  IconCloudArrowUp, IconDocumentDocFilled, IconDocumentPdfFilled, IconXmark
} from '../../UI/Icon';
import Input from '../../UI/Input.js';
import LabelWrapperItem from '../LabelWrapperItem.js';

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const UploadDocument = ({
  isLoading,
  handleSave,
  setErrorMsg,
  errorId,
  editingMaterial
}) => {
  const titleId = useId();
  const [selectedFile, setSelectedFile] = useState(() => {
    const name = editingMaterial?.meta?.fileName;
    return name ? { name, type: name } : null;
  });
  const [isFileInvalid, setIsFileInvalid] = useState(false);
  const fileInputRef = useRef(null);
  const pickerButtonRef = useRef(null);
  const removeButtonRef = useRef(null);
  const shouldRestoreFocus = useRef(false);
  const [changedMaterialData, setChangedMaterialData] = useState({});

  useEffect(() => {
    if (!shouldRestoreFocus.current) return;
    (selectedFile ? removeButtonRef : pickerButtonRef).current?.focus();
    shouldRestoreFocus.current = false;
  }, [selectedFile]);

  const handleMaterialDataChange = e => {
    const { name, value } = e.target;
    setChangedMaterialData(prev => ({ ...prev, [name]: value }));
  };
  const isEditingMode = !!editingMaterial;

  const handleFileSelect = file => {
    if (!file) return;
    const isAllowed = ALLOWED_FILE_TYPES.includes(file.type);
    setIsFileInvalid(!isAllowed);
    setErrorMsg(isAllowed ? '' : ALL_TEXTS.UPLOAD_A_PDF);
    if (isAllowed) {
      shouldRestoreFocus.current = [pickerButtonRef.current, fileInputRef.current].includes(document.activeElement);
      setSelectedFile(file);
      setChangedMaterialData(prev => ({ ...prev, file }));
    }
  };

  const handleDrop = event => {
    event.preventDefault();
    handleFileSelect(event.dataTransfer.files[0]);
  };

  const handleFileInputChange = event => {
    const input = event.currentTarget;
    handleFileSelect(input.files[0]);
    input.value = '';
  };

  const handleRemoveFile = () => {
    shouldRestoreFocus.current = document.activeElement === removeButtonRef.current;
    setSelectedFile(null);
    setIsFileInvalid(false);
    setErrorMsg('');
    setChangedMaterialData(prev => {
      const { file, ...rest } = prev;
      return rest;
    });
  };

  const handleUploadButtonClick = () => {
    handleSave({
      type: 'DOCUMENT',
      ...changedMaterialData,
      ...(isEditingMode && { status: editingMaterial?.status === 'ACTION_REQUIRED' ? 'PROCESSED' : editingMaterial?.status })
    });
  };

  return (
    <div className='jfMaterialEditor--container'>
      <div className='jfMaterialEditor--inner'>
        <div className='upload-document'>
          <div className='upload-document-container'>
            {isEditingMode && (
              <LabelWrapperItem
                heading={ALL_TEXTS.MATERIAL_TITLE}
                fieldId={titleId}
                customClass='p-0'
              >
                <Input
                  id={titleId}
                  name='title'
                  onChange={handleMaterialDataChange}
                  defaultValue={editingMaterial?.title || TRAIN_TYPES.DOCUMENT.name}
                />
              </LabelWrapperItem>
            )}

            <LabelWrapperItem
              heading={ALL_TEXTS.UPLOAD_FILES}
              desc={ALL_TEXTS.TRAIN_YOUR_CHATBOT}
              customClass='label'
            />
            {selectedFile ? (
              <div className='upload-document-preview'>
                {selectedFile.type.includes('pdf')
                  ? <IconDocumentPdfFilled className='upload-document-preview-icon' aria-hidden='true' />
                  : <IconDocumentDocFilled className='upload-document-preview-icon' aria-hidden='true' />}
                <p className='upload-document-preview-text'>{selectedFile.name}</p>
                <Button
                  variant='ghost'
                  className='upload-document-preview-text-close'
                  endIcon={<IconXmark />}
                  buttonRef={removeButtonRef}
                  aria-label={DYNAMIC_TEXTS.REMOVE_FILE(selectedFile.name)}
                  onClick={handleRemoveFile}
                />
              </div>
            ) : (
              <div onDragOver={event => event.preventDefault()} onDrop={handleDrop} className='upload-area-container'>
                <IconCloudArrowUp className='cloud-icon' aria-hidden='true' />
                <span className='upload-area-title'>{ALL_TEXTS.UPLOAD_A_DOCUMENT}</span>
                <p className='upload-area-desc'>
                  {ALL_TEXTS.DRAG_AND_DROP_YOUR_FILE}{' '}
                  <button
                    type='button'
                    className='upload-area-link'
                    ref={pickerButtonRef}
                    aria-describedby={isFileInvalid ? errorId : undefined}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {ALL_TEXTS.UPLOAD_FILE}
                  </button>
                </p>
              </div>
            )}
            <input
              type='file'
              accept={ALLOWED_FILE_TYPES.join(',')}
              onChange={handleFileInputChange}
              hidden
              ref={fileInputRef}
            />
          </div>
        </div>
      </div>
      <div className='jfMaterialEditor--footer'>
        <div className='upload-document-btn'>
          <Button
            size='medium'
            colorStyle='success'
            loader={isLoading}
            onClick={handleUploadButtonClick}
            disabled={!selectedFile}
          >
            {ALL_TEXTS.SAVE}
          </Button>
        </div>
      </div>
    </div>
  );
};

UploadDocument.propTypes = {
  handleSave: func.isRequired,
  isLoading: bool,
  setErrorMsg: func.isRequired,
  errorId: string.isRequired,
  editingMaterial: object
};

export default UploadDocument;
