/**
 * Get total statistics
 */
export const getStats = (countries) => {
  let totalStates = 0;
  let totalCities = 0;

  countries.forEach(country => {
    totalStates += country.states.length;
    country.states.forEach(state => {
      totalCities += state.cities.length;
    });
  });

  return {
    countries: countries.length,
    states: totalStates,
    cities: totalCities,
  };
};

/**
 * Search in countries, states, and cities
 */
export const searchData = (countries, searchTerm) => {
  if (!searchTerm.trim()) return countries;

  const term = searchTerm.toLowerCase();

  return countries
    .filter(country => 
      country.name.toLowerCase().includes(term) ||
      country.states.some(state =>
        state.name.toLowerCase().includes(term) ||
        state.cities.some(city => city.toLowerCase().includes(term))
      )
    )
    .map(country => ({
      ...country,
      states: country.states
        .filter(state =>
          state.name.toLowerCase().includes(term) ||
          state.cities.some(city => city.toLowerCase().includes(term))
        )
        .map(state => ({
          ...state,
          cities: state.cities.filter(city =>
            city.toLowerCase().includes(term)
          ),
        })),
    }));
};

/**
 * Sort countries by name
 */
export const sortCountries = (countries, order = 'asc') => {
  return [...countries].sort((a, b) => {
    const comparison = a.name.localeCompare(b.name);
    return order === 'asc' ? comparison : -comparison;
  });
};

/**
 * Deep clone data
 */
export const deepClone = (data) => {
  return JSON.parse(JSON.stringify(data));
};

/**
 * Validate country name
 */
export const validateName = (name) => {
  if (!name || typeof name !== 'string') return false;
  if (name.trim().length === 0) return false;
  if (name.trim().length > 100) return false;
  return true;
};

/**
 * Generate unique ID
 */
export const generateId = () => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};