import React from 'react';
import ThemeToggle from './ThemeToggle';

/**
 * Header Component
 */
export default function Header({
  theme,
  onThemeToggle,
  stats,
  onShowHelp,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) {
  return (
    <div className="app-header">
      <div className="header-top">
        <div>
          <h1 className="header-title">Geo ledger</h1>
          <p className="header-subtitle">
            Country → State → City (CRUD, prompts & confirms)
          </p>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <button
            className="btn btn-primary"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            className="btn btn-primary"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
          >
            ↷ Redo
          </button>
          <button
            className="btn btn-primary"
            onClick={onShowHelp}
            title="Show help (?)
"
          >
            ? Help
          </button>
        </div>
      </div>

      {stats && (
        <div className="stats-bar">
          <div className="stat-item">
            <div className="stat-value">{stats.countries}</div>
            <div className="stat-label">Countries</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{stats.states}</div>
            <div className="stat-label">States</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{stats.cities}</div>
            <div className="stat-label">Cities</div>
          </div>
        </div>
      )}
    </div>
  );
}