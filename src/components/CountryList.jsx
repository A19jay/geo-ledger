import React from 'react';
import StateList from './StateList';

/**
 * CountryList Component
 */
export default function CountryList({
  countries,
  selectedCountries,
  selectedStates,
  selectedCities,
  onToggleCountry,
  onToggleState,
  onToggleCity,
  onEditCountry,
  onDeleteCountry,
  onAddState,
  onEditState,
  onDeleteState,
  onAddCity,
  onDeleteCity,
}) {
  if (!countries || countries.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🌍</div>
        <div className="empty-state-text">
          No countries yet. Click "Add country" to get started!
        </div>
      </div>
    );
  }

  return (
    <div>
      {countries.map(country => (
        <div key={country.id} className="country-card">
          <div className="country-header">
            <div className="country-info">
              <input
                type="checkbox"
                className="country-checkbox"
                checked={selectedCountries.includes(country.id)}
                onChange={() => onToggleCountry(country.id)}
              />
              <div>
                <div className="country-name">{country.name}</div>
                <div className="country-stats">
                  {country.states.length} states •{' '}
                  {country.states.reduce(
                    (sum, state) => sum + state.cities.length,
                    0
                  )}{' '}
                  cities
                </div>
              </div>
            </div>
            <div className="action-buttons">
              <button
                className="btn btn-edit"
                onClick={() => onEditCountry(country.id)}
              >
                Edit
              </button>
              <button
                className="btn btn-delete"
                onClick={() => onDeleteCountry(country.id)}
              >
                Delete
              </button>
              <button
                className="btn btn-primary"
                onClick={() => onAddState(country.id)}
              >
                + State
              </button>
            </div>
          </div>

          {country.states.length > 0 ? (
            <StateList
              countryId={country.id}
              states={country.states}
              selectedStates={selectedStates}
              selectedCities={selectedCities}
              onToggleState={onToggleState}
              onToggleCity={onToggleCity}
              onEditState={onEditState}
              onDeleteState={onDeleteState}
              onAddCity={onAddCity}
              onDeleteCity={onDeleteCity}
            />
          ) : (
            <div className="empty-message">
              No states — add a state under this country.
            </div>
          )}
        </div>
      ))}
    </div>
  );
}