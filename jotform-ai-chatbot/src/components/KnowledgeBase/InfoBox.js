import React from 'react';
import classnames from 'classnames';
import {
  func, node, object, string
} from 'prop-types';

import '../../styles/infobox.scss';

import { ALL_TEXTS } from '../../constants';
import Button from '../UI/Button';
import { IconChevronLeft } from '../UI/Icon';

const InfoBox = ({
  icon, name, desc, iconClassName, headingRef, handleBack
}) => (
  <div className='jfInfobox'>
    {handleBack && (
      <Button
        aria-label={ALL_TEXTS.BACK}
        colorStyle='neutral'
        variant='ghost'
        startIcon={<IconChevronLeft />}
        onClick={handleBack}
        className='jfInfobox--back-btn'
      />
    )}
    <div className={classnames('jfInfobox--icon', iconClassName)} aria-hidden='true'>
      {icon}
    </div>
    <div className='jfInfobox--content'>
      <h2 className='jfInfobox--name' ref={headingRef} tabIndex={-1}>{name}</h2>
      <span className='jfInfobox--desc'>{desc}</span>
    </div>
  </div>
);

export default InfoBox;

InfoBox.propTypes = {
  icon: node.isRequired,
  name: string.isRequired,
  desc: string.isRequired,
  handleBack: func,
  iconClassName: string,
  headingRef: object.isRequired
};
