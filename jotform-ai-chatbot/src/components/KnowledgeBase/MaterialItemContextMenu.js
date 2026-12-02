import React from 'react';
import {
  Popover, PopoverButton, PopoverPanel, useClose
} from '@headlessui/react';
import { func } from 'prop-types';

import { ALL_TEXTS } from '../../constants';
import { useElementScrollListener } from '../../hooks';
import {
  IconEllipsisVertical, IconNotificationTextFilled, IconTrashExclamationFilled
} from '../UI/Icon';

const CloserComponentOnScroll = () => {
  const close = useClose();
  useElementScrollListener({
    targetElement: document.querySelector("[data-js='knowledge-scroll-container']"),
    callback: () => close()
  });
  return null;
};

const MaterialItemContextMenu = ({
  onSummaryClick,
  onDeleteClick
}) => (
  <Popover className='jfMaterialItemContextMenu'>
    <PopoverButton type='button' className='jfMaterialItemContextMenu--button' aria-label={ALL_TEXTS.MORE_ACTIONS}>
      <IconEllipsisVertical aria-hidden='true' />
    </PopoverButton>
    <PopoverPanel anchor='bottom end' className='jfMaterialItemContextMenu--panel'>
      {({ close }) => (
        <>
          <button
            type='button'
            onClick={() => {
              close();
              onSummaryClick?.();
            }}
            className='jfMaterialItemContextMenu--panel-button'
          >
            <IconNotificationTextFilled aria-hidden='true' />
            <span>{ALL_TEXTS.MATERIAL_SUMMARY}</span>
          </button>
          <button
            type='button'
            onClick={() => {
              close();
              onDeleteClick?.();
            }}
            className='jfMaterialItemContextMenu--panel-button jfMaterialItemContextMenu--panel-button-delete'
          >
            <IconTrashExclamationFilled aria-hidden='true' />
            <span>{ALL_TEXTS.DELETE_MATERIAL}</span>
          </button>
          <CloserComponentOnScroll />
        </>
      )}
    </PopoverPanel>
  </Popover>
);

export default MaterialItemContextMenu;

MaterialItemContextMenu.propTypes = {
  onSummaryClick: func,
  onDeleteClick: func
};
