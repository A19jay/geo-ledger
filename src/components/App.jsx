import React, { useState, useEffect } from 'react';
import CountryList from './CountryList';
import SearchFilter from './SearchFilter';
import ImportExport from './ImportExport';
import Header from './Header';
import Modal from './Modal';
import '../styles/App.css';
import '../styles/animations.css';
import '../styles/themes.css';
import { useLocalStorage, useTheme } from '../hooks/useLocalStorage';
import { useUndoRedo } from '../hooks/useUndoRedo';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { storageUtil } from '../utils/storage';
import {
  searchData,
  sortCountries,
  getStats,
  validateName,
  deepClone,
} from '../utils/dataHelpers';
import { STORAGE_KEYS, TOAST_DURATION } from '../utils/constants';

const DEFAULT_COUNTRIES = [
  {
    id: 1,
    name: 'India',
    states: [
      {
        id: 1,
        name: 'Karnataka',
        cities: ['Bengaluru', 'Mysuru'],
      },
      {
        id: 2,
        name: 'Atlas State',
        cities: [],
      },
    ],
  },
  {
    id: 2,
    name: 'Atlas Country',
    states: [],
  },
];

export default function App() {
  // State Management
  const [theme, toggleTheme] = useTheme('dark-theme');
  const [savedCountries] = useLocalStorage(STORAGE_KEYS.COUNTRIES, DEFAULT_COUNTRIES);
  
  const {
    state: countries,
    setState: setCountriesState,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndoRedo(savedCountries);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [notification, setNotification] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [showEditCountry, setShowEditCountry] = useState(false);
  const [showAddState, setShowAddState] = useState(false);
  const [showEditState, setShowEditState] = useState(false);
  const [showAddCity, setShowAddCity] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const [currentCountryId, setCurrentCountryId] = useState(null);
  const [currentStateId, setCurrentStateId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  // Persist countries to localStorage
  useEffect(() => {
    storageUtil.save(STORAGE_KEYS.COUNTRIES, countries);
  }, [countries]);

  // Toast notification
  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), TOAST_DURATION);
  };

  // Search and sort
  const filteredCountries = sortCountries(
    searchData(countries, searchTerm),
    sortOrder
  );

  const stats = getStats(countries);

  // Keyboard Shortcuts
  useKeyboardShortcuts({
    UNDO: undo,
    REDO: redo,
    SEARCH: () => {
      const searchInput = document.querySelector('.search-input');
      if (searchInput) searchInput.focus();
    },
    HELP: () => setShowHelp(!showHelp),
  });

  // ==================== COUNTRY OPERATIONS ====================

  const handleAddCountry = () => {
    setInputValue('');
    setInputError('');
    setShowAddCountry(true);
  };

  const handleConfirmAddCountry = () => {
    if (!validateName(inputValue)) {
      setInputError('Please enter a valid country name (1-100 characters)');
      return;
    }

    if (countries.some(c => c.name.toLowerCase() === inputValue.toLowerCase())) {
      setInputError('Country already exists');
      return;
    }

    const newCountry = {
      id: Date.now(),
      name: inputValue.trim(),
      states: [],
    };

    setCountriesState([...countries, newCountry]);
    setShowAddCountry(false);
    showToast(`✅ Country "${newCountry.name}" added successfully`, 'success');
  };

  const handleEditCountry = (id) => {
    const country = countries.find(c => c.id === id);
    if (!country) return;
    setCurrentCountryId(id);
    setInputValue(country.name);
    setInputError('');
    setShowEditCountry(true);
  };

  const handleConfirmEditCountry = () => {
    if (!validateName(inputValue)) {
      setInputError('Please enter a valid country name');
      return;
    }

    const country = countries.find(c => c.id === currentCountryId);
    if (inputValue === country.name) {
      setShowEditCountry(false);
      return;
    }

    if (countries.some(
      c => c.id !== currentCountryId && c.name.toLowerCase() === inputValue.toLowerCase()
    )) {
      setInputError('Country name already exists');
      return;
    }

    setPendingAction({
      type: 'editCountry',
      id: currentCountryId,
      newName: inputValue.trim(),
      oldName: country.name,
    });
    setConfirmMessage(`Rename "${country.name}" to "${inputValue.trim()}"?`);
    setShowEditCountry(false);
    setShowConfirm(true);
  };

  const handleDeleteCountry = (id) => {
    const country = countries.find(c => c.id === id);
    if (!country) return;
    const statCount = country.states.length;
    const cityCount = country.states.reduce((sum, state) => sum + state.cities.length, 0);
    setPendingAction({ type: 'deleteCountry', id });
    setConfirmMessage(
      `Delete "${country.name}"?\n(${statCount} states, ${cityCount} cities will also be deleted)`
    );
    setShowConfirm(true);
  };

  const handleBulkDeleteCountries = () => {
    if (selectedCountries.length === 0) {
      showToast('Please select countries to delete', 'warning');
      return;
    }
    const count = selectedCountries.length;
    setPendingAction({ type: 'bulkDeleteCountries', ids: selectedCountries });
    setConfirmMessage(`Delete ${count} selected countries and all their data?`);
    setShowConfirm(true);
  };

  // ==================== STATE OPERATIONS ====================

  const handleAddState = (countryId) => {
    setCurrentCountryId(countryId);
    setInputValue('');
    setInputError('');
    setShowAddState(true);
  };

  const handleConfirmAddState = () => {
    if (!validateName(inputValue)) {
      setInputError('Please enter a valid state name');
      return;
    }

    const country = countries.find(c => c.id === currentCountryId);
    if (!country) return;

    if (country.states.some(s => s.name.toLowerCase() === inputValue.toLowerCase())) {
      setInputError('State already exists in this country');
      return;
    }

    const newState = {
      id: Date.now(),
      name: inputValue.trim(),
      cities: [],
    };

    setCountriesState(
      countries.map(c =>
        c.id === currentCountryId
          ? { ...c, states: [...c.states, newState] }
          : c
      )
    );
    setShowAddState(false);
    showToast(`✅ State "${newState.name}" added successfully`, 'success');
  };

  const handleEditState = (countryId, stateId) => {
    const country = countries.find(c => c.id === countryId);
    if (!country) return;
    const state = country.states.find(s => s.id === stateId);
    if (!state) return;
    setCurrentCountryId(countryId);
    setCurrentStateId(stateId);
    setInputValue(state.name);
    setInputError('');
    setShowEditState(true);
  };

  const handleConfirmEditState = () => {
    if (!validateName(inputValue)) {
      setInputError('Please enter a valid state name');
      return;
    }

    const country = countries.find(c => c.id === currentCountryId);
    if (!country) return;
    const state = country.states.find(s => s.id === currentStateId);
    if (!state) return;

    if (inputValue === state.name) {
      setShowEditState(false);
      return;
    }

    if (country.states.some(
      s => s.id !== currentStateId && s.name.toLowerCase() === inputValue.toLowerCase()
    )) {
      setInputError('State name already exists');
      return;
    }

    setPendingAction({
      type: 'editState',
      countryId,
      stateId: currentStateId,
      newName: inputValue.trim(),
      oldName: state.name,
    });
    setConfirmMessage(`Rename "${state.name}" to "${inputValue.trim()}"?`);
    setShowEditState(false);
    setShowConfirm(true);
  };

  const handleDeleteState = (countryId, stateId) => {
    const country = countries.find(c => c.id === countryId);
    if (!country) return;
    const state = country.states.find(s => s.id === stateId);
    if (!state) return;
    const cityCount = state.cities.length;
    setPendingAction({ type: 'deleteState', countryId, stateId });
    setConfirmMessage(
      `Delete "${state.name}"?\n(${cityCount} cities will also be deleted)`
    );
    setShowConfirm(true);
  };

  // ==================== CITY OPERATIONS ====================

  const handleAddCity = (countryId, stateId) => {
    setCurrentCountryId(countryId);
    setCurrentStateId(stateId);
    setInputValue('');
    setInputError('');
    setShowAddCity(true);
  };

  const handleConfirmAddCity = () => {
    if (!validateName(inputValue)) {
      setInputError('Please enter a valid city name');
      return;
    }

    const country = countries.find(c => c.id === currentCountryId);
    if (!country) return;
    const state = country.states.find(s => s.id === currentStateId);
    if (!state) return;

    if (state.cities.some(c => c.toLowerCase() === inputValue.toLowerCase())) {
      setInputError('City already exists in this state');
      return;
    }

    setCountriesState(
      countries.map(c =>
        c.id === currentCountryId
          ? {
              ...c,
              states: c.states.map(s =>
                s.id === currentStateId
                  ? { ...s, cities: [...s.cities, inputValue.trim()] }
                  : s
              ),
            }
          : c
      )
    );
    setShowAddCity(false);
    showToast(`✅ City "${inputValue.trim()}" added successfully`, 'success');
  };

  const handleDeleteCity = (countryId, stateId, cityIndex) => {
    const country = countries.find(c => c.id === countryId);
    if (!country) return;
    const state = country.states.find(s => s.id === stateId);
    if (!state) return;
    const city = state.cities[cityIndex];
    
    setPendingAction({ type: 'deleteCity', countryId, stateId, cityIndex });
    setConfirmMessage(`Delete city "${city}"?`);
    setShowConfirm(true);
  };

  // ==================== SELECTION OPERATIONS ====================

  const handleToggleCountry = (countryId) => {
    setSelectedCountries(prev =>
      prev.includes(countryId)
        ? prev.filter(id => id !== countryId)
        : [...prev, countryId]
    );
  };

  const handleToggleState = (stateId) => {
    setSelectedStates(prev =>
      prev.includes(stateId)
        ? prev.filter(id => id !== stateId)
        : [...prev, stateId]
    );
  };

  const handleToggleCity = (cityId) => {
    setSelectedCities(prev =>
      prev.includes(cityId)
        ? prev.filter(id => id !== cityId)
        : [...prev, cityId]
    );
  };

  // ==================== IMPORT/EXPORT ====================

  const handleImportData = (importedCountries) => {
    if (Array.isArray(importedCountries) && importedCountries.length > 0) {
      setCountriesState(importedCountries);
      showToast(`✅ Successfully imported ${importedCountries.length} countries`, 'success');
    } else {
      showToast('❌ Invalid data format', 'error');
    }
  };

  const handleClearAll = () => {
    setPendingAction({ type: 'clearAll' });
    setConfirmMessage('Delete ALL countries, states, and cities? This cannot be undone!');
    setShowConfirm(true);
  };

  // ==================== CONFIRM DIALOG ====================

  const handleConfirmAction = () => {
    if (!pendingAction) return;

    try {
      switch (pendingAction.type) {
        case 'editCountry':
          setCountriesState(
            countries.map(c =>
              c.id === pendingAction.id
                ? { ...c, name: pendingAction.newName }
                : c
            )
          );
          showToast(`✅ "${pendingAction.oldName}" renamed to "${pendingAction.newName}"`, 'success');
          break;

        case 'deleteCountry':
          const deletedCountry = countries.find(c => c.id === pendingAction.id);
          setCountriesState(countries.filter(c => c.id !== pendingAction.id));
          showToast(`✅ Country "${deletedCountry.name}" deleted`, 'success');
          break;

        case 'bulkDeleteCountries':
          const deletedCount = pendingAction.ids.length;
          setCountriesState(countries.filter(c => !pendingAction.ids.includes(c.id)));
          setSelectedCountries([]);
          showToast(`✅ ${deletedCount} countries deleted`, 'success');
          break;

        case 'editState':
          setCountriesState(
            countries.map(c =>
              c.id === pendingAction.countryId
                ? {
                    ...c,
                    states: c.states.map(s =>
                      s.id === pendingAction.stateId
                        ? { ...s, name: pendingAction.newName }
                        : s
                    ),
                  }
                : c
            )
          );
          showToast(`✅ "${pendingAction.oldName}" renamed to "${pendingAction.newName}"`, 'success');
          break;

        case 'deleteState':
          const deletedState = countries
            .find(c => c.id === pendingAction.countryId)
            ?.states.find(s => s.id === pendingAction.stateId);
          setCountriesState(
            countries.map(c =>
              c.id === pendingAction.countryId
                ? { ...c, states: c.states.filter(s => s.id !== pendingAction.stateId) }
                : c
            )
          );
          showToast(`✅ State "${deletedState.name}" deleted`, 'success');
          break;

        case 'deleteCity':
          const deletedCity = countries
            .find(c => c.id === pendingAction.countryId)
            ?.states.find(s => s.id === pendingAction.stateId)
            ?.cities[pendingAction.cityIndex];
          setCountriesState(
            countries.map(c =>
              c.id === pendingAction.countryId
                ? {
                    ...c,
                    states: c.states.map(s =>
                      s.id === pendingAction.stateId
                        ? {
                            ...s,
                            cities: s.cities.filter(
                              (_, i) => i !== pendingAction.cityIndex
                            ),
                          }
                        : s
                    ),
                  }
                : c
            )
          );
          showToast(`✅ City "${deletedCity}" deleted`, 'success');
          break;

        case 'clearAll':
          setCountriesState([]);
          setSelectedCountries([]);
          setSelectedStates([]);
          setSelectedCities([]);
          showToast('✅ All data cleared', 'success');
          break;

        default:
          break;
      }
    } catch (error) {
      showToast('❌ An error occurred: ' + error.message, 'error');
    }

    setShowConfirm(false);
    setPendingAction(null);
    setConfirmMessage('');
  };

  // ==================== RENDER ====================

  return (
    <div className={`app-container`}>
      <Header
        theme={theme}
        onThemeToggle={toggleTheme}
        stats={stats}
        onShowHelp={() => setShowHelp(!showHelp)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
      />

      {showHelp && (
        <div className="keyboard-shortcuts">
          <div className="shortcuts-title">⌨️ Keyboard Shortcuts</div>
          <div className="shortcut-item">
            <span>Undo</span>
            <span className="shortcut-key">Ctrl+Z</span>
          </div>
          <div className="shortcut-item">
            <span>Redo</span>
            <span className="shortcut-key">Ctrl+Y</span>
          </div>
          <div className="shortcut-item">
            <span>Search</span>
            <span className="shortcut-key">Ctrl+K</span>
          </div>
          <div className="shortcut-item">
            <span>Help</span>
            <span className="shortcut-key">?</span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          className="btn btn-primary"
          onClick={handleAddCountry}
        >
          + Add country
        </button>
        {selectedCountries.length > 0 && (
          <button
            className="btn btn-delete"
            onClick={handleBulkDeleteCountries}
          >
            🗑️ Delete ({selectedCountries.length})
          </button>
        )}
        <button
          className="btn btn-warning"
          onClick={handleClearAll}
        >
          ⚠️ Clear All
        </button>
      </div>

      <SearchFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onClear={() => setSearchTerm('')}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
      />

      <ImportExport
        countries={countries}
        onImport={handleImportData}
      />

      <CountryList
        countries={filteredCountries}
        selectedCountries={selectedCountries}
        selectedStates={selectedStates}
        selectedCities={selectedCities}
        onToggleCountry={handleToggleCountry}
        onToggleState={handleToggleState}
        onToggleCity={handleToggleCity}
        onEditCountry={handleEditCountry}
        onDeleteCountry={handleDeleteCountry}
        onAddState={handleAddState}
        onEditState={handleEditState}
        onDeleteState={handleDeleteState}
        onAddCity={handleAddCity}
        onDeleteCity={handleDeleteCity}
      />

      {/* Add Country Modal */}
      <Modal
        isOpen={showAddCountry}
        title="Add Country"
        message="Enter the name of the new country:"
        inputValue={inputValue}
        onInputChange={setInputValue}
        onConfirm={handleConfirmAddCountry}
        onCancel={() => setShowAddCountry(false)}
        type="input"
        error={inputError}
      />

      {/* Edit Country Modal */}
      <Modal
        isOpen={showEditCountry}
        title="Edit Country"
        message="Update the country name:"
        inputValue={inputValue}
        onInputChange={setInputValue}
        onConfirm={handleConfirmEditCountry}
        onCancel={() => setShowEditCountry(false)}
        type="input"
        error={inputError}
      />

      {/* Add State Modal */}
      <Modal
        isOpen={showAddState}
        title="Add State"
        message="Enter the name of the new state:"
        inputValue={inputValue}
        onInputChange={setInputValue}
        onConfirm={handleConfirmAddState}
        onCancel={() => setShowAddState(false)}
        type="input"
        error={inputError}
      />

      {/* Edit State Modal */}
      <Modal
        isOpen={showEditState}
        title="Edit State"
        message="Update the state name:"
        inputValue={inputValue}
        onInputChange={setInputValue}
        onConfirm={handleConfirmEditState}
        onCancel={() => setShowEditState(false)}
        type="input"
        error={inputError}
      />

      {/* Add City Modal */}
      <Modal
        isOpen={showAddCity}
        title="Add City"
        message="Enter the name of the new city:"
        inputValue={inputValue}
        onInputChange={setInputValue}
        onConfirm={handleConfirmAddCity}
        onCancel={() => setShowAddCity(false)}
        type="input"
        error={inputError}
      />

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirm}
        title="Confirm Action"
        message={confirmMessage}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setShowConfirm(false);
          setPendingAction(null);
          setConfirmMessage('');
        }}
        type="confirm"
      />

      {/* Notification Toast */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          <div className="notification-message">{notification.message}</div>
        </div>
      )}
    </div>
  );
}