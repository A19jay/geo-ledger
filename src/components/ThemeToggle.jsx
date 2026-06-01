import React from 'react';

/**
 * Theme Toggle Component
 */
export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      className="btn btn-primary"
      onClick={onToggle}
      title={`Switch to ${theme === 'dark-theme' ? 'light' : 'dark'} theme`}
    >
      {theme === 'dark-theme' ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}