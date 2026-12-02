import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import {
  bool, func, object, string
} from 'prop-types';

import '../../styles/material-summary-modal.scss';

import { getMaterialById } from '../../api';
import { ALL_TEXTS } from '../../constants';
import { platformSettings } from '../../utils';
import Button from '../UI/Button';
import { IconAnnotationInfoFilled } from '../UI/Icon';
import Modal, { ModalTitle } from '../UI/Modal';

const getTextBlock = (title, content, contentCustomClass) => (
  <div className='getTextBlock'>
    <h3 className='getTextBlock--title'>{title}</h3>
    <div className={`getTextBlock--content ${contentCustomClass}`}>
      {content}
    </div>
  </div>
);

const MaterialSummaryModal = ({
  material,
  icon,
  iconClassName,
  materialTitle,
  materialURL,
  materialContent,
  isOpen,
  onClose
}) => {
  const [trainedMaterial, setTrainedMaterial] = useState({ status: 'loading', content: '' });
  const agentId = material?.agent_id;
  const materialId = material?.uuid;

  const closeModal = () => {
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    let current = true;
    setTrainedMaterial({ status: 'loading', content: '' });
    getMaterialById(agentId, materialId, platformSettings.PROVIDER_API_KEY)
      .then(({ trained_data: trainedData }) => {
        if (current) setTrainedMaterial({ status: 'ready', content: trainedData });
      })
      .catch(() => {
        if (current) setTrainedMaterial({ status: 'error', content: '' });
      });

    return () => {
      current = false;
    };
  }, [isOpen, agentId, materialId]);

  const content = (
    <>
      <div role='status'>
        {trainedMaterial.status === 'loading' && ALL_TEXTS.LOADING}
      </div>
      <div role='alert'>
        {trainedMaterial.status === 'error' && ALL_TEXTS.MATERIAL_CONTENT_LOAD_ERROR}
      </div>
      {trainedMaterial.content}
    </>
  );

  return (
    <Modal
      open={isOpen}
      onClose={closeModal}
      size='large'
    >
      <div className='material-summary-modal--title'>
        <span className={classNames('material-summary-modal--title-icon', iconClassName)}>
          {icon || <IconAnnotationInfoFilled />}
        </span>
        <div className='material-summary-modal--title-text'>
          <ModalTitle as='strong'>{materialTitle}</ModalTitle>
          <span>{materialURL}</span>
        </div>
      </div>
      <div className='material-summary-modal--content'>
        {materialContent && getTextBlock(ALL_TEXTS.MATERIAL_SUMMARY, materialContent, 'summary')}
        {getTextBlock(ALL_TEXTS.MATERIAL_CONTENT, content, 'content')}
      </div>
      <div className='material-summary-modal--footer'>
        <Button onClick={closeModal} colorStyle='primary' variant='filled'>Done</Button>
      </div>
    </Modal>
  );
};

export default MaterialSummaryModal;

MaterialSummaryModal.propTypes = {
  material: object,
  icon: string,
  iconClassName: string,
  materialURL: string,
  materialTitle: string,
  materialContent: string,
  isOpen: bool,
  onClose: func
};
