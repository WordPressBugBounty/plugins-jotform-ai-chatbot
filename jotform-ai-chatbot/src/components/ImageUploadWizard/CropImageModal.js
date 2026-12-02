import React, { useEffect, useRef, useState } from 'react';
import {
  bool, func, shape, string
} from 'prop-types';
import { Cropper } from 'react-cropper';

import 'cropperjs/dist/cropper.css';

import { saveInstallment } from '../../api';
import { ALL_TEXTS } from '../../constants';
import Button from '../UI/Button';
import {
  IconArrowLeftHalf, IconArrowRotateLeft, IconArrowRotateRight,
  IconArrowsToLineHorizontal, IconArrowsToLineVertical, IconEraserFilled, IconWandMagicFilled
} from '../UI/Icon';
import Modal, { ModalDescription, ModalTitle } from '../UI/Modal';
import ImageUploadInput from './ImageUploadInput';
import { base64ToFile } from './utils';

const CROP_FIELDS = [
  { name: 'left', label: ALL_TEXTS.CROP_LEFT_POSITION, min: 0 },
  { name: 'top', label: ALL_TEXTS.CROP_TOP_POSITION, min: 0 },
  { name: 'width', label: ALL_TEXTS.CROP_WIDTH, min: 1 },
  { name: 'height', label: ALL_TEXTS.CROP_HEIGHT, min: 1 }
];

const CropImageModal = ({
  isOpen,
  image,
  onSuccess,
  onError,
  useRemoveBg,
  useImageEditor,
  username,
  handleUploadToServer,
  onSelectImage,
  onClose = f => f,
  onRemoveImageBackground,
  closeModal,
  onFileInputChange,
  allowedTypes
}) => {
  useEffect(() => {
    if (isOpen) {
      saveInstallment('cropImageModal');
    }
  }, [isOpen]);

  const cropperRef = useRef(null);
  const fileInputRef = useRef(null);

  const [removeBg, setRemoveBg] = useState(false);
  const [removeImageBackgroundLoading, setRemoveImageBackgroundLoading] = useState(false);
  const [uploadImageLoading, setUploadImageLoading] = useState(false);
  const [nonBgImage, setNonBgImage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [cropBox, setCropBox] = useState(null);
  const cropBusy = removeImageBackgroundLoading || uploadImageLoading;

  useEffect(() => {
    setCropBox(null);
    if (!isOpen || !image) {
      setImageUrl('');
      return undefined;
    }

    const url = URL.createObjectURL(image);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image, isOpen]);

  const handleRemoveImageBackground = async ({ payload }) => (onRemoveImageBackground(username, payload));

  const handleCrop = () => {
    const cropperElement = cropperRef?.current?.cropper;
    if (cropperElement) {
      const croppedCanvas = cropperElement.getCroppedCanvas({
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high'
      });
      const croppedImage = croppedCanvas.toDataURL('image/png', 1);
      cropperElement.disable();
      const croppedFileName = `${image.name.replace(/\.[^.]+$/, '')}.png`;
      const file = base64ToFile(croppedImage, croppedFileName, 'image/png');
      if (onSelectImage) {
        onSelectImage(file);
        closeModal();
        return;
      }
      setUploadImageLoading(true);
      if (handleUploadToServer && onSuccess) {
        handleUploadToServer(file)
          .then(({ message }) => {
            onSuccess(message);
            closeModal();
          })
          .catch(error => {
            console.error(error);
            onError?.(error);
          })
          .finally(() => {
            setUploadImageLoading(false);
            cropperElement.enable();
          });
      }
    }
  };

  const handleRemoveBackgroundBtn = () => {
    const cropperElement = cropperRef?.current?.cropper;
    if (!removeBg && !nonBgImage && cropperElement) {
      setRemoveImageBackgroundLoading(true);
      cropperElement.disable();
      return handleRemoveImageBackground({ payload: { image } })
        .then(data => {
          if (data) {
            setNonBgImage(`data:image/png;base64,${data}`);
            setRemoveBg(true);
            cropperElement.enable();
          }
        })
        .finally(() => {
          setRemoveImageBackgroundLoading(false);
          cropperElement.enable();
        });
    }
    setRemoveBg(!removeBg);
  };

  const onCropChange = () => {
    const box = cropperRef.current?.cropper.getCropBoxData();
    if (box?.width) {
      setCropBox(Object.fromEntries(CROP_FIELDS.map(({ name }) => [name, Math.round(box[name])])));
    }
  };

  const applyCropField = ({ currentTarget }) => {
    const { name, valueAsNumber, validity } = currentTarget;
    if (cropBusy || !cropBox || !cropperRef.current) return;

    if (validity.valid && Number.isFinite(valueAsNumber)) {
      cropperRef.current.cropper.setCropBoxData({ [name]: valueAsNumber });
    }
    onCropChange();
  };

  const handleRotate = (angle = 90) => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      cropper.clear();
      cropper.rotate(angle);
      cropper.zoomTo(0);

      const containerData = cropper.getContainerData();
      const imageData = cropper.getImageData();
      const zoomRatio = Math.min(
        containerData.width / imageData.naturalWidth,
        containerData.height / imageData.naturalHeight
      );
      cropper.zoomTo(zoomRatio);
      cropper.crop();
      const canvasData = cropper.getCanvasData();

      cropper.setCropBoxData({
        left: canvasData.left,
        top: canvasData.top,
        width: canvasData.width,
        height: canvasData.height
      });
      onCropChange();
    }
  };

  const handleScale = (target) => { // 'vertical' | 'horizontal'
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      const { scaleX, scaleY } = cropper.getData();
      if (target === 'horizontal') {
        cropper.scaleX(scaleX * -1);
        return;
      }
      cropper.scaleY(scaleY * -1);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size='large'
      className='jfModal--image-upload'
    >
      <div className='jfModal--title jfModal--title-row jfModal--title-bordered'>
        <div className='jfModal--title-icon jfModal--title-icon-small jfModal--title-icon-informative' aria-hidden='true'>
          <IconWandMagicFilled />
        </div>
        <div className='jfModal--title-content'>
          <ModalTitle as='h3'>{ALL_TEXTS.EDIT_AVATAR_IMAGE}</ModalTitle>
          <ModalDescription>{ALL_TEXTS.CROP_AND_EDIT_IMAGE}</ModalDescription>
        </div>
      </div>
      <div className='jfModal--body'>
        <Cropper
          ref={cropperRef}
          src={(removeBg && nonBgImage) ? nonBgImage : imageUrl}
          className='jfModal--image-upload-cropper'
          style={{ height: 400, width: '100%' }}
          zoomable={false}
          viewMode={1}
          autoCropArea={1}
          ready={onCropChange}
          cropend={onCropChange}
          guides
        />
        <details className='jfModal--image-upload-crop-settings'>
          <summary>{ALL_TEXTS.ADJUST_CROP_AREA}</summary>
          <p>{ALL_TEXTS.APPLY_CROP_FIELD_INSTRUCTIONS}</p>
          <div className='jfModal--image-upload-crop-fields'>
            {CROP_FIELDS.map(({ name, label, min }) => (
              <label key={name}>
                {label}
                <input
                  type='number'
                  name={name}
                  min={min}
                  value={cropBox?.[name] ?? ''}
                  disabled={!cropBox || cropBusy}
                  onChange={({ target: { value } }) => {
                    setCropBox(box => ({ ...box, [name]: value }));
                  }}
                  onBlur={applyCropField}
                  onKeyDown={event => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      applyCropField(event);
                    }
                  }}
                />
              </label>
            ))}
          </div>
        </details>
        <div className='jfModal--image-upload-adjust'>
          {useImageEditor && (<span className='jfModal--image-upload-adjust-text'>Adjust Image</span>)}
          <div className='jfModal--image-upload-adjust-buttons'>
            {useImageEditor && (
              <div className='jfModal--image-upload-adjust-buttons-option'>
                <div className='jfModal--image-upload-adjust-buttons-option-inner'>
                  <Button
                    colorStyle='secondary'
                    variant='outline'
                    startIcon={<IconArrowsToLineHorizontal />}
                    aria-label={ALL_TEXTS.FLIP_IMAGE_HORIZONTALLY}
                    onClick={() => handleScale('horizontal')}
                  />
                  <Button
                    colorStyle='secondary'
                    variant='outline'
                    startIcon={<IconArrowsToLineVertical />}
                    aria-label={ALL_TEXTS.FLIP_IMAGE_VERTICALLY}
                    onClick={() => handleScale('vertical')}
                  />
                </div>
                <div className='jfModal--image-upload-adjust-buttons-option-inner'>
                  <Button
                    colorStyle='secondary'
                    variant='outline'
                    startIcon={<IconArrowRotateLeft />}
                    aria-label={ALL_TEXTS.ROTATE_IMAGE_LEFT}
                    onClick={() => handleRotate(270)}
                  />
                  <Button
                    colorStyle='secondary'
                    variant='outline'
                    startIcon={<IconArrowRotateRight />}
                    aria-label={ALL_TEXTS.ROTATE_IMAGE_RIGHT}
                    onClick={() => handleRotate(90)}
                  />
                </div>
              </div>
            )}
            {useRemoveBg && (
              <Button
                colorStyle='secondary'
                variant='outline'
                className=''
                loader={removeImageBackgroundLoading}
                onClick={handleRemoveBackgroundBtn}
                startIcon={removeBg ? <IconArrowLeftHalf /> : <IconEraserFilled />}
              >
                {removeBg ? 'Reset' : 'Remove background'}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className='jfModal--actions jfModal--actions-end'>
        <ImageUploadInput
          ref={fileInputRef}
          accept={allowedTypes}
          onChange={onFileInputChange}
          size='medium'
          text={ALL_TEXTS.CHANGE_IMAGE}
        />
        <Button
          onClick={handleCrop}
          colorStyle='success'
          variant='filled'
          loader={uploadImageLoading}
        >
          {ALL_TEXTS.SAVE}
        </Button>
      </div>
    </Modal>
  );
};

CropImageModal.propTypes = {
  isOpen: bool.isRequired,
  image: shape({ name: string, type: string }).isRequired,
  onSuccess: func.isRequired,
  onError: func.isRequired,
  useRemoveBg: bool.isRequired,
  useImageEditor: bool.isRequired,
  username: string.isRequired,
  handleUploadToServer: func.isRequired,
  onSelectImage: func.isRequired,
  onClose: func.isRequired,
  onRemoveImageBackground: func.isRequired,
  closeModal: func.isRequired,
  onFileInputChange: func.isRequired,
  allowedTypes: string.isRequired
};

export default CropImageModal;
