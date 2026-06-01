import React, { useState } from 'react';

/**
 * Search and Filter Component
 */
export default function SearchFilter({
  searchTerm,
  onSearchChange,
  onClear,
  sortOrder,
  onSortChange,
}) {
  return (
    <div className="search-filter-section">
      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search countries, states, or cities... (Ctrl+K)"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          autoFocus
        />
        {searchTerm && (
          <button className="btn btn-primary" onClick={onClear}>
            Clear
          </button>
        )}
      </div>

      <div className="filter-buttons">
        <button
          className={`btn btn-add ${sortOrder === 'asc' ? 'filter-active' : ''}`}
          onClick={() => onSortChange('asc')}
        >
          ↑ A-Z
        </button>
        <button
          className={`btn btn-add ${sortOrder === 'desc' ? 'filter-active' : ''}`}
          onClick={() => onSortChange('desc')}
        >
          ↓ Z-A
        </button>
      </div>
    </div>
  );
}