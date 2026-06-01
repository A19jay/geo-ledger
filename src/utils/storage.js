import { STORAGE_KEYS } from './constants';

/**
 * Safe localStorage wrapper with error handling
 */
export const storageUtil = {
  /**
   * Save data to localStorage
   */
  save: (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error saving to localStorage: ${error}`);
      return false;
    }
  },

  /**
   * Load data from localStorage
   */
  load: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error loading from localStorage: ${error}`);
      return defaultValue;
    }
  },

  /**
   * Remove data from localStorage
   */
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing from localStorage: ${error}`);
      return false;
    }
  },

  /**
   * Clear all data from localStorage
   */
  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error(`Error clearing localStorage: ${error}`);
      return false;
    }
  },

  /**
   * Get all keys from localStorage
   */
  getAllKeys: () => {
    try {
      return Object.keys(localStorage);
    } catch (error) {
      console.error(`Error getting keys from localStorage: ${error}`);
      return [];
    }
  },
};

/**
 * Export data as JSON
 */
export const exportToJSON = (data, filename = 'data.json') => {
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Import data from JSON file
 */
export const importFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
};

/**
 * Export data as CSV
 */
export const exportToCSV = (countries, filename = 'geo-ledger.csv') => {
  let csv = 'Country,State,City\n';
  
  countries.forEach(country => {
    if (country.states.length === 0) {
      csv += `"${country.name}",,\n`;
    } else {
      country.states.forEach(state => {
        if (state.cities.length === 0) {
          csv += `"${country.name}","${state.name}",\n`;
        } else {
          state.cities.forEach(city => {
            csv += `"${country.name}","${state.name}","${city}"\n`;
          });
        }
      });
    }
  });
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};