import React, { forwardRef } from 'react';
import { Dialog as HeadlessModal, DialogPanel } from '@headlessui/react';
import classnames from 'classnames';
import PropTypes from 'prop-types';

import '../../styles/modal.scss';

import { ALL_TEXTS } from '../../constants';
import Button from './Button';
import { IconXmark } from './Icon';

export { Description as ModalDescription, DialogTitle as ModalTitle, Portal } from '@headlessui/react';

const Modal = forwardRef(({
  open,
  onClose,
  initialFocus,
  zIndex,
  children,
  size,
  noFade,
  as: InnerComponent,
  fitOnMobile,
  className,
  ...rest
}, ref) => {
  const containerClassName = classnames(
    'jfModal',
    {
      'fit-on-mobile': fitOnMobile,
      'no-fade': noFade
    },
    className
  );

  const modalClassName = classnames(
    'jfModal--container',
    {
      'jfModal--container-small': size === 'small',
      'jfModal--container-medium': size === 'medium',
      'jfModal--container-large': size === 'large'
    }
  );

  return (
    <HeadlessModal
      onClose={onClose}
      open={open}
      initialFocus={initialFocus}
      style={{ zIndex }}
      className={containerClassName}
      ref={ref}
      data-magnet-modal
    >
      <DialogPanel
        as={InnerComponent}
        className={modalClassName}
        {...rest}
      >
        <div className='jfModal--close'>
          <Button
            onClick={onClose}
            startIcon={<IconXmark />}
            colorStyle='secondary'
            rounded
            aria-label={ALL_TEXTS.CLOSE_DIALOG}
          />
        </div>
        {children}
      </DialogPanel>
    </HeadlessModal>
  );
});

Modal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  initialFocus: PropTypes.oneOfType([
    PropTypes.shape({
      current: PropTypes.instanceOf(Element)
    }),
    PropTypes.func
  ]),
  zIndex: PropTypes.number,
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  noFade: PropTypes.bool,
  as: PropTypes.elementType,
  fitOnMobile: PropTypes.bool,
  className: PropTypes.string
};

Modal.defaultProps = {
  open: false,
  zIndex: 1000,
  size: 'medium',
  noFade: false,
  as: 'div',
  fitOnMobile: false,
  className: '',
  initialFocus: null
};

export default Modal;
