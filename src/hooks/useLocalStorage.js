import { useState, useEffect } from 'react';
import { storageUtil } from '../utils/storage';

/**
 * Custom hook for localStorage persistence
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = storageUtil.load(key);
      return item !== null ? item : initialValue;
    } catch (error) {
      console.error(`Error reading from localStorage:`, error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      storageUtil.save(key, valueToStore);
    } catch (error) {
      console.error(`Error saving to localStorage:`, error);
    }
  };

  return [storedValue, setValue];
};

/**
 * Custom hook for theme persistence
 */
export const useTheme = (initialTheme = 'dark-theme') => {
  const [theme, setTheme] = useLocalStorage('theme', initialTheme);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark-theme' ? 'light-theme' : 'dark-theme';
    setTheme(newTheme);
  };

  return [theme, toggleTheme];
};