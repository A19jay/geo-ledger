import React from 'react';

/**
 * CityList Component
 */
export default function CityList({
  countryId,
  stateId,
  cities,
  selectedCities,
  onToggleCity,
  onDeleteCity,
}) {
  return (
    <div className="cities-section">
      {cities.map((city, index) => {
        const cityId = `${countryId}-${stateId}-${index}`;
        return (
          <div key={index} className="city-item">
            <div className="city-info">
              <input
                type="checkbox"
                className="city-checkbox"
                checked={selectedCities.includes(cityId)}
                onChange={() => onToggleCity(cityId)}
              />
              <span className="city-name">{city}</span>
            </div>
            <button
              className="btn btn-delete"
              onClick={() => onDeleteCity(countryId, stateId, index)}
            >
              Delete
            </button>
          </div>
        );
      })}
    </div>
  );
}