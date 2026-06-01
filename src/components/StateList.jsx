import React from 'react';
import CityList from './CityList';

/**
 * StateList Component
 */
export default function StateList({
  countryId,
  states,
  selectedStates,
  selectedCities,
  onToggleState,
  onToggleCity,
  onEditState,
  onDeleteState,
  onAddCity,
  onDeleteCity,
}) {
  return (
    <div className="states-section">
      {states.map(state => (
        <div key={state.id} className="state-card">
          <div className="state-header">
            <div className="state-info">
              <input
                type="checkbox"
                className="state-checkbox"
                checked={selectedStates.includes(state.id)}
                onChange={() => onToggleState(state.id)}
              />
              <div className="state-name">{state.name}</div>
            </div>
            <div className="action-buttons">
              <button
                className="btn btn-edit"
                onClick={() => onEditState(countryId, state.id)}
              >
                Edit
              </button>
              <button
                className="btn btn-delete"
                onClick={() => onDeleteState(countryId, state.id)}
              >
                Delete
              </button>
              <button
                className="btn btn-add"
                onClick={() => onAddCity(countryId, state.id)}
              >
                + City
              </button>
            </div>
          </div>

          {state.cities.length > 0 ? (
            <CityList
              countryId={countryId}
              stateId={state.id}
              cities={state.cities}
              selectedCities={selectedCities}
              onToggleCity={onToggleCity}
              onDeleteCity={onDeleteCity}
            />
          ) : (
            <div className="empty-message">No cities in this state.</div>
          )}
        </div>
      ))}
    </div>
  );
}