import React, {
  useEffect, useId, useRef, useState
} from 'react';
import {
  arrayOf, func, number, oneOf, shape, string
} from 'prop-types';

import '../../styles/training-source-picker.scss';

import { ALL_TEXTS, DYNAMIC_TEXTS } from '../../constants';
import { useTrainingSources } from '../../hooks/useTrainingSources';
import Button from '../UI/Button';
import Checkbox from '../UI/Checkbox';
import Dropdown from '../UI/Dropdown';
import { IconChevronLeft, IconChevronRight, IconMagnifyingGlass } from '../UI/Icon';
import Input from '../UI/Input';
import Modal, { ModalDescription, ModalTitle } from '../UI/Modal';
import Radio from '../UI/Radio';

const PAGE_SIZE = 25;
const TYPES = {
  all: ALL_TEXTS.TRAINING_ALL_TYPES,
  page: ALL_TEXTS.TRAINING_PAGES,
  post: ALL_TEXTS.TRAINING_POSTS
};

const getVisiblePages = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, 'next-gap', total];
  if (current >= total - 2) return [1, 'previous-gap', total - 2, total - 1, total];
  return [1, 'previous-gap', current, 'next-gap', total];
};

const TrainingSourcePicker = ({
  sources: providedSources, selection, onApply, onClose
}) => {
  const { sources, loadFailed, retry } = useTrainingSources(providedSources);
  const pickerId = useId();
  const titleRef = useRef(null);
  const bodyRef = useRef(null);
  const listRef = useRef(null);
  const selectedOnlyRef = useRef(null);
  const pendingApply = useRef(false);
  const [scope, setScope] = useState(selection.scope);
  const [ids, setIds] = useState(() => new Set(selection.ids));
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [section, setSection] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [isApplying, setIsApplying] = useState(false);
  const [applyFailed, setApplyFailed] = useState(false);

  useEffect(() => () => { pendingApply.current = false; }, []);

  const isCustom = scope === 'selected';
  const facetLabel = type === 'page' ? ALL_TEXTS.TRAINING_SECTION : ALL_TEXTS.TRAINING_CATEGORY;
  const availableSources = sources ?? [];
  const sections = [...new Set(availableSources.filter(source => source.type === type).map(source => source.section))]
    .sort((left, right) => left.localeCompare(right));
  const selectedIds = sources ? new Set(availableSources.filter(source => ids.has(source.id)).map(source => source.id)) : ids;
  const query = search.trim().toLocaleLowerCase();
  const matches = availableSources.filter(source => (
    (type === 'all' || source.type === type)
    && (!section || (source.section || 'top-level') === section)
    && (!isCustom || !selectedOnly || ids.has(source.id))
    && source.title.toLocaleLowerCase().includes(query)
  ));
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = matches.slice(start, start + PAGE_SIZE);
  const pageIsSelected = rows.every(source => ids.has(source.id));

  const changePage = next => {
    setPage(next);
    if (listRef.current) listRef.current.scrollTop = 0;
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };

  const resetPage = (update, value) => {
    update(value);
    changePage(1);
  };

  const updateSelection = (items, checked) => {
    setIds(previous => {
      const next = new Set(previous);
      items.forEach(({ id }) => {
        if (checked) next.add(id);
        else next.delete(id);
      });
      return next;
    });

    if (selectedOnly && !checked) {
      changePage(1);
      selectedOnlyRef.current?.querySelector('input')?.focus();
    }
  };

  const applySelection = async () => {
    if (pendingApply.current) return;
    pendingApply.current = true;
    setIsApplying(true);
    setApplyFailed(false);
    try {
      const result = await onApply({ scope, ids: isCustom ? [...selectedIds] : [] });
      if (result === false || result === null) throw new Error('Training selection was not saved');
      if (pendingApply.current) onClose();
    } catch {
      if (pendingApply.current) setApplyFailed(true);
    } finally {
      if (pendingApply.current) {
        pendingApply.current = false;
        setIsApplying(false);
      }
    }
  };

  const summary = isCustom ? DYNAMIC_TEXTS.TRAINING_SELECTED_COUNT(selectedIds.size) : ALL_TEXTS.TRAINING_ALL_PUBLIC;

  return (
    <Modal open onClose={onClose} initialFocus={titleRef} size='large' className='training-picker'>
      <div className='jfModal--header'>
        <div className='jfModal--header-title'>
          <ModalTitle ref={titleRef} tabIndex={-1}>{ALL_TEXTS.TRAINING_MANAGE_CONTENT}</ModalTitle>
          <ModalDescription>{ALL_TEXTS.TRAINING_MANAGE_DESCRIPTION}</ModalDescription>
        </div>
      </div>
      <div className='training-picker--body' ref={bodyRef}>
        <div className='training-picker--controls'>
          <fieldset className='training-picker--scope'>
            <legend>{ALL_TEXTS.TRAINING_SCOPE}</legend>
            <Radio
              name='training-content-scope'
              label={ALL_TEXTS.TRAINING_ALL_PUBLIC}
              checked={!isCustom}
              onChange={() => resetPage(setScope, 'all')}
            />
            <Radio
              name='training-content-scope'
              label={ALL_TEXTS.TRAINING_SELECTED_CONTENT}
              checked={isCustom}
              onChange={() => resetPage(setScope, 'selected')}
            />
          </fieldset>
          <div className='training-picker--filters'>
            <Input
              type='search'
              aria-label={ALL_TEXTS.TRAINING_SEARCH}
              placeholder={ALL_TEXTS.TRAINING_SEARCH}
              value={search}
              onChange={event => resetPage(setSearch, event.target.value)}
              prefix={{ as: 'span', icon: <IconMagnifyingGlass aria-hidden='true' /> }}
            />
            <Dropdown
              ariaLabel={ALL_TEXTS.TRAINING_TYPE}
              anchorPadding={8}
              value={type}
              onChange={value => {
                setSection('');
                resetPage(setType, value);
              }}
            >
              {Object.entries(TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Dropdown>
            {type !== 'all' && (
              <Dropdown ariaLabel={facetLabel} anchorPadding={8} value={section} onChange={value => resetPage(setSection, value)}>
                <option value=''>{type === 'page' ? ALL_TEXTS.TRAINING_ALL_SECTIONS : ALL_TEXTS.TRAINING_ALL_CATEGORIES}</option>
                {sections.map(name => <option key={name} value={name || 'top-level'}>{name || ALL_TEXTS.TRAINING_TOP_LEVEL}</option>)}
              </Dropdown>
            )}
          </div>
          {isCustom && (
            <div className='training-picker--selection'>
              <div ref={selectedOnlyRef}>
                <Checkbox
                  label={ALL_TEXTS.TRAINING_SELECTED_ONLY}
                  checked={selectedOnly}
                  onChange={event => resetPage(setSelectedOnly, event.currentTarget.checked)}
                />
              </div>
              {rows.length > 0 && (
                <Button
                  size='small'
                  variant='ghost'
                  onClick={() => updateSelection(rows, !pageIsSelected)}
                >
                  {pageIsSelected ? ALL_TEXTS.TRAINING_CLEAR_PAGE : ALL_TEXTS.TRAINING_SELECT_PAGE}
                </Button>
              )}
            </div>
          )}
        </div>
        <div className='training-picker--results'>
          <div className='training-picker--columns' aria-hidden='true'>
            <span>{ALL_TEXTS.TRAINING_CONTENT}</span>
            <span>{ALL_TEXTS.TRAINING_CONTEXT}</span>
            <span>{ALL_TEXTS.TRAINING_ITEM_TYPE}</span>
          </div>
          <div className='training-picker--list' ref={listRef}>
            {!sources && !loadFailed && <p className='training-picker--empty' role='status'>{ALL_TEXTS.LOADING}</p>}
            {loadFailed && (
              <div className='training-picker--empty'>
                <p role='alert'>{ALL_TEXTS.TRAINING_LOAD_ERROR}</p>
                <Button colorStyle='secondary' size='small' onClick={retry}>{ALL_TEXTS.RETRY_CONNECTION}</Button>
              </div>
            )}
            {rows.length > 0 && (
              <ul aria-label={ALL_TEXTS.TRAINING_CONTENT_RESULTS}>
                {rows.map(({
                  id, title, section: group, type: sourceType
                }) => {
                  const isPage = sourceType === 'page';
                  const context = group || (isPage ? ALL_TEXTS.TRAINING_TOP_LEVEL : '');
                  const contextId = [pickerId, id, 'context'].join('-');
                  const typeId = [pickerId, id, 'type'].join('-');

                  return (
                    <li key={id} className='training-picker--row' data-selected={isCustom && ids.has(id) ? '' : undefined}>
                      <div className='training-picker--row-title'>
                        {isCustom ? (
                          <Checkbox
                            label={title}
                            checked={ids.has(id)}
                            aria-describedby={context ? [typeId, contextId].join(' ') : typeId}
                            onChange={event => updateSelection([{ id }], event.currentTarget.checked)}
                          />
                        ) : title}
                      </div>
                      <span className='training-picker--row-context' id={contextId}>{context}</span>
                      <span className='training-picker--row-type' id={typeId}>
                        {isPage ? ALL_TEXTS.TRAINING_PAGE : ALL_TEXTS.TRAINING_POST}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            {sources && rows.length === 0 && <p className='training-picker--empty'>{ALL_TEXTS.TRAINING_NO_RESULTS}</p>}
          </div>
        </div>
      </div>
      <div className='training-picker--pagination'>
        {sources && (
          <span role='status'>
            {matches.length ? DYNAMIC_TEXTS.TRAINING_RANGE(start + 1, start + rows.length, matches.length) : ALL_TEXTS.TRAINING_ZERO_RESULTS}
          </span>
        )}
        {pageCount > 1 && (
          <nav className='training-picker--page-controls' aria-label={ALL_TEXTS.TRAINING_PAGINATION}>
            <Button
              aria-label={ALL_TEXTS.TRAINING_PREVIOUS}
              colorStyle='secondary'
              size='small'
              variant='ghost'
              startIcon={<IconChevronLeft />}
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage === 1}
            />
            {getVisiblePages(currentPage, pageCount).map(item => (
              typeof item === 'number' ? (
                <Button
                  key={item}
                  aria-label={DYNAMIC_TEXTS.TRAINING_PAGE_NUMBER(item)}
                  aria-current={item === currentPage ? 'page' : undefined}
                  colorStyle={item === currentPage ? 'primary' : 'secondary'}
                  size='small'
                  variant={item === currentPage ? 'filled' : 'ghost'}
                  onClick={() => changePage(item)}
                >
                  {item}
                </Button>
              ) : <span key={item} className='training-picker--page-gap' aria-hidden='true'>…</span>
            ))}
            <Button
              aria-label={ALL_TEXTS.NEXT}
              colorStyle='secondary'
              size='small'
              variant='ghost'
              startIcon={<IconChevronRight />}
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage === pageCount}
            />
          </nav>
        )}
      </div>
      <div className='jfModal--actions jfModal--actions-end training-picker--actions'>
        <span role={applyFailed ? 'alert' : 'status'}>
          {applyFailed ? ALL_TEXTS.AUTO_TRAINING_SAVE_ERROR : summary}
        </span>
        <Button colorStyle='secondary' onClick={onClose}>{ALL_TEXTS.CANCEL}</Button>
        <Button
          onClick={applySelection}
          disabled={!sources || (isCustom && !selectedIds.size)}
          loader={isApplying}
          aria-busy={isApplying}
        >
          {ALL_TEXTS.TRAINING_APPLY}
        </Button>
      </div>
    </Modal>
  );
};

TrainingSourcePicker.propTypes = {
  sources: arrayOf(shape({
    id: number.isRequired,
    title: string.isRequired,
    type: oneOf(['page', 'post']).isRequired,
    section: string.isRequired
  })),
  selection: shape({
    scope: oneOf(['all', 'selected']).isRequired,
    ids: arrayOf(number).isRequired
  }).isRequired,
  onApply: func.isRequired,
  onClose: func.isRequired
};

export default TrainingSourcePicker;
