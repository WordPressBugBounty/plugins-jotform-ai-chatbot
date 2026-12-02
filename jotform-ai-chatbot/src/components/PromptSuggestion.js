/* eslint-disable react/no-array-index-key */
import React, {
  forwardRef, useCallback, useEffect, useRef, useState
} from 'react';
import PropTypes from 'prop-types';

import { getSentenceRecommendations } from '../api';
import { ALL_TEXTS, DYNAMIC_TEXTS } from '../constants';
import { highlightMatches } from '../utils';

const PromptSuggestion = forwardRef(({
  inputValue, onSelect
}, ref) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isPopoverVisible, setIsPopoverVisible] = useState(false);
  const popoverRef = useRef(null);
  const debounceTimeout = useRef(null);
  const latestRequestRef = useRef(0);
  const [hasSelected, setHasSelected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const closeSuggestions = useCallback(() => {
    clearTimeout(debounceTimeout.current);
    latestRequestRef.current += 1;
    setIsPopoverVisible(false);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasSelected || !inputValue || inputValue.length < 5 || inputValue.length > 100) {
      closeSuggestions();
      return undefined;
    }

    const currentRequestId = latestRequestRef.current + 1;
    latestRequestRef.current = currentRequestId;
    debounceTimeout.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await getSentenceRecommendations(inputValue);
        if (latestRequestRef.current === currentRequestId) {
          const results = Array.isArray(response) ? response : [];
          setSuggestions(results.slice(0, 5));
          setIsPopoverVisible(results.length > 0);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        if (latestRequestRef.current === currentRequestId) {
          setSuggestions([]);
          setIsPopoverVisible(false);
          setIsLoading(false);
        }
      } finally {
        if (latestRequestRef.current === currentRequestId) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(debounceTimeout.current);
      latestRequestRef.current += 1;
    };
  }, [inputValue, hasSelected, closeSuggestions]);

  const handleSelect = (suggestion) => {
    onSelect(suggestion);
    closeSuggestions();
    setHasSelected(true);
  };

  useEffect(() => {
    if (inputValue === '') {
      setHasSelected(false);
    }
  }, [inputValue]);

  const keywords = Array.from(
    new Set(
      inputValue
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0)
    )
  );

  useEffect(() => {
    const isInPrompt = target => ref.current?.contains(target) || popoverRef.current?.contains(target);
    const handleClickOutside = event => {
      if (!isInPrompt(event.target)) closeSuggestions();
    };
    const handleFocusOut = event => {
      if (isInPrompt(event.target) && !isInPrompt(event.relatedTarget)) closeSuggestions();
    };
    const handleEscape = event => {
      if (event.key !== 'Escape' || !isInPrompt(event.target) || (!isPopoverVisible && !isLoading)) return;
      event.preventDefault();
      if (popoverRef.current?.contains(event.target)) ref.current?.focus();
      closeSuggestions();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('focusout', handleFocusOut);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('focusout', handleFocusOut);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [ref, closeSuggestions, isPopoverVisible, isLoading]);

  const rectangleWidths = [32, 64, 96, 120, 144, 180, 216, 240];
  const shuffleArray = (array) => [...array].sort(() => Math.random() - 0.5);
  const [rectangleSets] = useState(() => [...Array(5)].map(() => {
    const shuffledWidths = shuffleArray(rectangleWidths);
    const lines = [[], []];
    let currentLine = 0;
    let currentWidth = 0;

    shuffledWidths.forEach((width) => {
      if (currentWidth + width <= 640) {
        lines[currentLine].push(width);
        currentWidth += width;
      } else if (currentLine === 0) {
        currentLine = 1;
        currentWidth = width;
        lines[currentLine].push(width);
      }
    });

    return lines;
  }));

  const hasSuggestions = isPopoverVisible && suggestions.length > 0;
  const suggestionPanel = (isLoading || hasSuggestions) && (
    <div className='jfPrompt-suggestion' ref={popoverRef}>
      {isLoading && (
        <div className='jfPrompt-suggestion-skeleton' aria-hidden='true'>
          {rectangleSets.map((lines, index) => (
            <div key={index} className='jfPrompt-skeleton-item'>
              {lines.map((line, i) => (
                <div key={i} className='rectangle-container'>
                  {line.map((width, j) => (
                    <div key={j} className='rectangle' style={{ width: `${width}px` }} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {!isLoading && hasSuggestions && (
        <>
          {suggestions.map((suggestion, index) => (
            <button
              type='button'
              key={index}
              onClick={() => handleSelect(suggestion)}
              onMouseDown={(e) => e.preventDefault()}
              className='jfPrompt-suggestion-item'
            >
              {highlightMatches(suggestion, keywords)}
            </button>
          ))}
        </>
      )}
    </div>
  );

  let announcement = '';
  if (isLoading) announcement = ALL_TEXTS.LOADING;
  else if (hasSuggestions) announcement = DYNAMIC_TEXTS.PROMPT_SUGGESTION_COUNT(suggestions.length);

  return (
    <>
      <span className='sr-only' role='status' aria-atomic='true'>{announcement}</span>
      {suggestionPanel}
    </>
  );
});

PromptSuggestion.propTypes = {
  inputValue: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired
};

export default PromptSuggestion;
