import React, { useEffect } from 'react';
import { bool, func } from 'prop-types';

import { saveInstallment } from '../api';
import { ALL_TEXTS } from '../constants';
import { translationRenderer } from '../utils';
import Button from './UI/Button';
import { IconExclamationCircleFilled, IconHeadset } from './UI/Icon';
import Modal, { ModalDescription, ModalTitle } from './UI/Modal';

// TODO: add UI & content for support modal
const SupportModal = ({ isModalVisible, onGotoSupportPageClick, onCloseClick }) => {
  useEffect(() => {
    if (isModalVisible) {
      saveInstallment('supportDialog');
    }
  }, [isModalVisible]);

  return (
    <Modal
      open={isModalVisible}
      onClose={onCloseClick}
      size='small'
    >
      <div className='jfModal--title'>
        <div className='jfModal--title-icon jfModal--title-icon-informative' aria-hidden='true'>
          <IconHeadset />
        </div>
        <ModalTitle>
          {ALL_TEXTS.OPEN_A_SUPPORT_TICKET}
        </ModalTitle>
        <ModalDescription style={{ marginBottom: 0 }}>
          {ALL_TEXTS.YOU_WILL_BE_REDIRECTED_TO_SUPPORT}
        </ModalDescription>
        <div className='jfModal--title-info'>
          <IconExclamationCircleFilled className='jfModal--title-info-icon' aria-hidden='true' />
          <p>
            {translationRenderer(ALL_TEXTS.TO_SUBMIT_A_TICKET_PLEASE)({
              renderer1: str => (<strong key='forum'>{str}</strong>),
              renderer2: str => (<strong key='wordpress'>{str}</strong>)
            })}
          </p>
        </div>
      </div>
      <div className='jfModal--actions'>
        <Button
          colorStyle='secondary'
          variant='outline'
          onClick={onCloseClick}
        >
          {ALL_TEXTS.CANCEL}
        </Button>
        <Button
          colorStyle='primary'
          // variant='outline'
          onClick={onGotoSupportPageClick}
          aria-label={`${ALL_TEXTS.GO_TO_SUPPORT_PAGE} ${ALL_TEXTS.OPENS_IN_NEW_TAB}`}
        >
          {ALL_TEXTS.GO_TO_SUPPORT_PAGE}
        </Button>
      </div>
    </Modal>
  );
};

export default SupportModal;

SupportModal.propTypes = {
  isModalVisible: bool.isRequired,
  onCloseClick: func.isRequired,
  onGotoSupportPageClick: func.isRequired
};
