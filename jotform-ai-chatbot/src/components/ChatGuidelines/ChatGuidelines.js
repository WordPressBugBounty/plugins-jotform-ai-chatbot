import React, {
  useMemo, useRef, useState
} from 'react';
import debounce from 'lodash/debounce';

import '../../styles/chat-guidelines.scss';

import { ALL_TEXTS, DELETE_INSTRUCTION_DEBOUNCE_TIMEOUT, DYNAMIC_TEXTS } from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS, waitForRequest } from '../../store';
import { generateTempId } from '../../utils';
import DeleteInstructionModal from '../DeleteInstructionModal';
import Button from '../UI/Button';
import { IconPlusSquareFilled, IconTrashFilled } from '../UI/Icon';
import Input from '../UI/Input';

const ChatGuidelines = () => {
  const { state, dispatch } = useWizard();

  const lastInputRef = useRef();
  const addButtonRef = useRef();
  const deleteButtons = useRef(new Map());
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const {
    persona,
    previewAgentId,
    platformSettings: { PROVIDER_API_KEY }
  } = state;

  const formatInstructions = (personaText) => {
    if (!personaText) return [];
    return personaText.split('\n')
      .map(line => line.replace(/^- /, ''))
      .filter(line => line.trim() !== '')
      .map(line => ({ text: line, id: generateTempId() }));
  };

  const [instructions, setInstructions] = useState(formatInstructions(persona));

  const prepareInstructionsForUpdate = (guidelinesArray) => guidelinesArray.map(({ text }) => `${text}`).join('\n');

  const debouncedUpdateInstructions = useMemo(() => debounce(async guidelinesData => {
    const data = { prop: 'persona', type: 'agent', value: prepareInstructionsForUpdate(guidelinesData) };
    const result = await waitForRequest(dispatch, ACTION_CREATORS.saveAgentProperty(previewAgentId, data, PROVIDER_API_KEY));
    if (result?.props) dispatch(ACTION_CREATORS.setPersona(data.value, previewAgentId));
  }, DELETE_INSTRUCTION_DEBOUNCE_TIMEOUT), [dispatch, previewAgentId, PROVIDER_API_KEY]);

  const handleChange = (value, id) => {
    setInstructions(prev => {
      const nextInstructions = prev.map(instruction => (instruction.id === id ? { ...instruction, text: value } : instruction));
      debouncedUpdateInstructions(nextInstructions);
      return nextInstructions;
    });
  };

  const handleModalDelete = (id) => {
    const index = instructions.findIndex(instruction => instruction.id === id);
    const nextId = (instructions[index + 1] ?? instructions[index - 1])?.id;
    setInstructions(prev => {
      const nextInstructions = prev.filter(instruction => instruction.id !== id);
      debouncedUpdateInstructions(nextInstructions);
      return nextInstructions;
    });
    setIsDeleteModalOpen(false);
    requestAnimationFrame(() => {
      (deleteButtons.current.get(nextId) ?? addButtonRef.current)?.focus();
    });
  };

  const handleDeleteButtonClick = (id) => {
    setIsDeleteModalOpen(true);
    setDeleteId(id);
  };

  const handleAddClick = () => {
    if (lastInputRef.current?.value === '') return;
    setInstructions(prev => prev.concat({ id: generateTempId(), text: '' }));
    setTimeout(() => {
      lastInputRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      handleAddClick();
    }
  };

  return (
    <div className='jfpContent-wrapper--ai-persona-title'>
      <div>
        <h3>{ALL_TEXTS.CHAT_GUIDELINES}</h3>
        <p>{ALL_TEXTS.SET_CLEAR_RULES}</p>
      </div>
      {instructions.map(({ id, text }, index) => (
        <div key={id} className='chat-guidelines'>
          <Input
            value={text}
            aria-label={DYNAMIC_TEXTS.CHAT_GUIDELINE_NUMBER(index + 1)}
            ref={index === instructions.length - 1 ? lastInputRef : undefined}
            onChange={e => handleChange(e.target.value, id)}
            onKeyDown={handleKeyDown}
          />
          <Button
            className='chat-guidelines-delete-btn'
            size='small'
            colorStyle='secondary'
            variant='ghost'
            startIcon={<IconTrashFilled />}
            aria-label={DYNAMIC_TEXTS.REMOVE_CHAT_GUIDELINE(index + 1)}
            buttonRef={button => {
              if (button) deleteButtons.current.set(id, button);
              else deleteButtons.current.delete(id);
            }}
            onClick={() => handleDeleteButtonClick(id)}
          />
        </div>
      ))}
      <Button
        className='chat-guidelines-new-btn'
        buttonRef={addButtonRef}
        startIcon={<IconPlusSquareFilled />}
        disabled={lastInputRef.current?.value === ''}
        onClick={handleAddClick}
      >{ALL_TEXTS.ADD_NEW}
      </Button>
      <DeleteInstructionModal
        isOpen={isDeleteModalOpen}
        onDeleteClick={() => handleModalDelete(deleteId)}
        onCloseClick={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};

export default ChatGuidelines;
