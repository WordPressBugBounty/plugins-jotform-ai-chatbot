import React, {
  useId, useLayoutEffect, useRef, useState
} from 'react';
import { bool, func, object } from 'prop-types';

import { ALL_TEXTS } from '../../../constants/texts.js';
import { safeJSONParse } from '../../../utils/index.js';
import Button from '../../UI/Button.js';
import Input from '../../UI/Input.js';
import Textarea from '../../UI/Textarea.js';
import LabelWrapperItem from '../LabelWrapperItem.js';

const QuestionAnswer = ({
  isLoading,
  handleSave,
  editingMaterial
}) => {
  const formId = useId();
  const questionId = `${formId}-question`;
  const answerId = `${formId}-answer`;
  const questionRef = useRef(null);
  const answerRef = useRef(null);
  const invalidFieldToFocus = useRef(null);
  const editingQA = safeJSONParse(editingMaterial?.data);
  const [inputValidation, setInputValidation] = useState([]);

  useLayoutEffect(() => {
    const field = invalidFieldToFocus.current;
    invalidFieldToFocus.current = null;
    field?.focus();
  }, [inputValidation]);

  const isEditingMode = !!editingMaterial;

  const isQuestionInvalid = inputValidation.includes('question');
  const isAnswerInvalid = inputValidation.includes('answer');

  const clearError = field => setInputValidation(current => current.filter(key => key !== field));

  const validateAndSend = () => {
    if (isLoading) return;
    const { value: question } = questionRef.current;
    const { value: answer } = answerRef.current;
    const invalidFields = [];
    if (!question.trim()) invalidFields.push('question');
    if (!answer.trim()) invalidFields.push('answer');
    if (invalidFields.length > 0) {
      invalidFieldToFocus.current = (invalidFields[0] === 'question' ? questionRef : answerRef).current;
    }
    setInputValidation(invalidFields);
    if (invalidFields.length > 0) return;

    handleSave({
      type: 'QA',
      data: JSON.stringify({ question, answer }),
      ...(isEditingMode && { status: editingMaterial?.status === 'ACTION_REQUIRED' ? 'PROCESSED' : editingMaterial?.status })
    });
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      validateAndSend();
    }
  };

  return (
    <div className='jfMaterialEditor--container'>
      <div className='jfMaterialEditor--inner'>
        <LabelWrapperItem
          heading={ALL_TEXTS.QUESTION}
          desc={ALL_TEXTS.TRAIN_THE_AI}
          fieldId={questionId}
        >
          <div className='question-wrapper'>
            <Input
              className='w-full'
              size='medium'
              placeholder={ALL_TEXTS.ENTER_QUESTION}
              id={questionId}
              required
              aria-invalid={isQuestionInvalid || undefined}
              aria-describedby={[`${questionId}-description`, isQuestionInvalid && `${questionId}-error`].filter(Boolean).join(' ')}
              onKeyDown={handleKeyDown}
              onChange={() => clearError('question')}
              defaultValue={editingQA?.question}
              ref={questionRef}
            />
            <p id={`${questionId}-error`} role='alert' className={isQuestionInvalid ? 'jfMaterialEditor--field-error' : 'sr-only'}>
              {isQuestionInvalid && ALL_TEXTS.FIELD_REQUIRED}
            </p>
            <div className='answer-wrapper'>
              <label htmlFor={answerId} className='answer-title'>{ALL_TEXTS.ANSWER}</label>
              <Textarea
                className='w-full h-52 border border-navy-100 radius'
                size='medium'
                defaultValue={editingQA?.answer}
                placeholder={ALL_TEXTS.PROVIDE_ANSWER}
                id={answerId}
                required
                aria-invalid={isAnswerInvalid || undefined}
                aria-describedby={isAnswerInvalid ? `${answerId}-error` : undefined}
                onChange={() => clearError('answer')}
                ref={answerRef}
              />
              <p id={`${answerId}-error`} role='alert' className={isAnswerInvalid ? 'jfMaterialEditor--field-error' : 'sr-only'}>
                {isAnswerInvalid && ALL_TEXTS.FIELD_REQUIRED}
              </p>
            </div>
          </div>
        </LabelWrapperItem>
      </div>
      <div className='jfMaterialEditor--footer'>
        <Button
          className='w-24'
          size='medium'
          colorStyle='success'
          loader={isLoading}
          onClick={validateAndSend}
        >
          {ALL_TEXTS.SAVE}
        </Button>
      </div>
    </div>
  );
};

QuestionAnswer.propTypes = {
  isLoading: bool.isRequired,
  handleSave: func.isRequired,
  editingMaterial: object
};

export default QuestionAnswer;
