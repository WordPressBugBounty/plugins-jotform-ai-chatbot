import React from 'react';
import classnames from 'classnames';
import { node, string } from 'prop-types';

const LabelWrapperItem = ({
  children,
  heading,
  desc,
  customClass,
  fieldId
}) => (
  <div className={classnames(
    'jfMaterialEditor--label-wrapper',
    customClass
  )}
  >
    <div>
      <h3>{fieldId ? <label htmlFor={fieldId}>{heading}</label> : heading}</h3>
      {desc && <p id={fieldId ? `${fieldId}-description` : undefined}>{desc}</p>}
    </div>
    {children}
  </div>
);

LabelWrapperItem.propTypes = {
  children: node,
  heading: string.isRequired,
  desc: string,
  customClass: string,
  fieldId: string
};

export default LabelWrapperItem;
