import React, { useEffect } from 'react';

import { saveInstallment } from '../api';
import WhatsNewImg from '../assets/images/whats-new-img-ca.png';
import { ALL_TEXTS, WHATS_NEW_MODAL_LCST_FLAG } from '../constants';
import { useLocalStorageModal } from '../hooks';
import Button from './UI/Button';
import Modal, { ModalDescription, ModalTitle } from './UI/Modal';

const WhatsNewModal = () => {
  const [isModalVisible, closeModal] = useLocalStorageModal(WHATS_NEW_MODAL_LCST_FLAG);

  useEffect(() => {
    if (isModalVisible) {
      saveInstallment('whatsNewDialog_v3_6_0');
    }
  }, [isModalVisible]);

  return (
    <Modal
      open={isModalVisible}
      onClose={closeModal}
      size='medium'
      className='jfModal--whats-new'
    >
      <div className='jfModal--header'>
        <div className='jfModal--header-title'>
          <ModalTitle as='h3'>{ALL_TEXTS.WHATS_NEW}</ModalTitle>
          <ModalDescription>{ALL_TEXTS.GET_THE_LATEST_CHANGES_AND_UPDATES}</ModalDescription>
        </div>
      </div>
      <div className='jfModal--body'>
        <img src={WhatsNewImg} className='jfModal--body-img' alt='Chatbot Whats New' />
        <div className='jfModal--body-content' role='region' aria-labelledby='avatar-upload-title'>
          <p id='avatar-upload-title'>You can now <strong>upload your own image and use it as your chatbot’s avatar.</strong></p>
          <p>Make your chatbot truly yours by matching your brand, persona, or organization. <span>No more default avatars that don’t fit.</span></p>
          <p><strong>Upload your image and customize your avatar in seconds.</strong></p>
        </div>
      </div>
      <div className='jfModal--footer'>
        <Button
          colorStyle='primary'
          // variant='outline'
          onClick={closeModal}
        >
          {ALL_TEXTS.TRY_IT_NOW}
        </Button>
      </div>
    </Modal>
  );
};

export default WhatsNewModal;
