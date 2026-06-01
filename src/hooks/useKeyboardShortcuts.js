import { useEffect } from 'react';
import { KEYBOARD_SHORTCUTS } from '../utils/constants';

/**
 * Custom hook for keyboard shortcuts
 */
export const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handleKeyPress = (e) => {
      Object.entries(shortcuts).forEach(([name, callback]) => {
        const shortcut = KEYBOARD_SHORTCUTS[name];
        if (!shortcut) return;

        const isCtrlOrCmd = e.ctrlKey || e.metaKey;
        const isKeyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();

        if (shortcut.ctrl && isCtrlOrCmd && isKeyMatch) {
          e.preventDefault();
          callback();
        } else if (!shortcut.ctrl && isKeyMatch) {
          e.preventDefault();
          callback();
        }
      });
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [shortcuts]);
};