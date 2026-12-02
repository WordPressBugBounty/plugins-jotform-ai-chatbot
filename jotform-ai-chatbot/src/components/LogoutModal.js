import React, { useEffect } from 'react';
import { bool, func } from 'prop-types';

import { saveInstallment } from '../api';
import { ALL_TEXTS } from '../constants';
import Button from './UI/Button';
import { IconExclamationCircleFilled, IconXmarkCircle } from './UI/Icon';
import Modal, { ModalDescription, ModalTitle } from './UI/Modal';

const LogoutModal = ({
  isOpen,
  isLogoutLoading,
  onLogoutClick,
  onCloseClick
}) => {
  useEffect(() => {
    if (isOpen) {
      saveInstallment('unpublishDialog');
    }
  }, [isOpen]);

  return (
    <Modal
      open={isOpen}
      onClose={onCloseClick}
      size='small'
    >
      <div className='jfModal--title'>
        <div className='jfModal--title-icon jfModal--title-icon-error' aria-hidden='true'>
          <IconXmarkCircle />
        </div>
        <ModalTitle>{ALL_TEXTS.LOGOUT_DIALOG_TITLE}</ModalTitle>
        <ModalDescription style={{ marginBottom: 0 }}>
          {ALL_TEXTS.LOGOUT_DIALOG_DESC}
        </ModalDescription>
        <div className='jfModal--title-info'>
          <IconExclamationCircleFilled className='jfModal--title-info-icon' aria-hidden='true' />
          <p>{ALL_TEXTS.LOGOUT_DIALOG_INFO}</p>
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
          colorStyle='error'
          // loader={isLogoutLoading}
          disabled={isLogoutLoading}
          onClick={onLogoutClick}
          aria-live='polite'
        >
          {isLogoutLoading
            ? ALL_TEXTS.LOGGINGOUT
            : ALL_TEXTS.LOGOUT}
        </Button>
      </div>
    </Modal>
  );
};

LogoutModal.propTypes = {
  isOpen: bool.isRequired,
  onLogoutClick: func.isRequired,
  onCloseClick: func.isRequired,
  isLogoutLoading: bool.isRequired
};

export default LogoutModal;
