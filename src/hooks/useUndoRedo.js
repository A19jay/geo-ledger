import { useState, useCallback } from 'react';
import { deepClone } from '../utils/dataHelpers';
import { MAX_HISTORY_ITEMS } from '../utils/constants';

/**
 * Custom hook for undo/redo functionality
 */
export const useUndoRedo = (initialValue) => {
  const [history, setHistory] = useState([deepClone(initialValue)]);
  const [index, setIndex] = useState(0);

  const state = history[index];

  const setState = useCallback((newState) => {
    const newHistory = history.slice(0, index + 1);
    newHistory.push(deepClone(newState));
    
    // Limit history size
    if (newHistory.length > MAX_HISTORY_ITEMS) {
      newHistory.shift();
    } else {
      setIndex(newHistory.length - 1);
    }
    
    setHistory(newHistory);
  }, [history, index]);

  const undo = useCallback(() => {
    if (index > 0) {
      setIndex(index - 1);
    }
  }, [index]);

  const redo = useCallback(() => {
    if (index < history.length - 1) {
      setIndex(index + 1);
    }
  }, [index, history.length]);

  const canUndo = index > 0;
  const canRedo = index < history.length - 1;

  return {
    state,
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
    history,
  };
};