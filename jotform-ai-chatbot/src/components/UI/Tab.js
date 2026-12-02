import React, {
  createContext, forwardRef, useContext, useMemo, useState
} from 'react';
import { Tab as HeadlessTab, TabList as HeadlessTabList } from '@headlessui/react';
import cx from 'classnames';
import {
  elementType, func, node, number, string
} from 'prop-types';

const TabFocusContext = createContext(null);

export const TabList = ({ children, ...props }) => {
  const [focusedTabId, setFocusedTabId] = useState(null);
  const tabFocus = useMemo(() => ({ focusedTabId, setFocusedTabId }), [focusedTabId]);

  const handleBlur = ({ currentTarget, relatedTarget }) => {
    if (!currentTarget.contains(relatedTarget)) setFocusedTabId(null);
  };

  return (
    <TabFocusContext.Provider value={tabFocus}>
      <HeadlessTabList {...props} onBlur={handleBlur}>{children}</HeadlessTabList>
    </TabFocusContext.Provider>
  );
};

TabList.propTypes = { children: node.isRequired };

// In manual tablists, Tab leaves the list even if arrow keys moved focus off the selected tab.
const RovingTabButton = forwardRef(({
  buttonComponent: ButtonComponent, id, onFocus, tabIndex, ...props
}, ref) => {
  const { focusedTabId, setFocusedTabId } = useContext(TabFocusContext);
  const handleFocus = (event) => {
    setFocusedTabId(id);
    onFocus?.(event);
  };
  const focusIndex = focusedTabId === id ? 0 : -1;

  return (
    <ButtonComponent
      {...props}
      id={id}
      ref={ref}
      tabIndex={focusedTabId === null ? tabIndex : focusIndex}
      onFocus={handleFocus}
    />
  );
});
RovingTabButton.displayName = 'RovingTabButton';
RovingTabButton.propTypes = {
  buttonComponent: elementType.isRequired,
  id: string,
  onFocus: func,
  tabIndex: number
};

const Tab = ({ as = 'button', className = '', children }) => (
  <HeadlessTab
    as={RovingTabButton}
    buttonComponent={as}
    className={({ selected }) => cx(className, { isActive: selected })}
  >
    {children}
  </HeadlessTab>
);

Tab.propTypes = {
  as: elementType,
  className: string,
  children: node.isRequired
};

export default Tab;
