import React, { useState } from 'react';
import '../styles/modal.css';

/**
 * Reusable Modal Component
 */
export default function Modal({
  isOpen,
  title,
  message,
  inputValue,
  onInputChange,
  onConfirm,
  onCancel,
  type = 'confirm',
  error = '',
  success = '',
  buttons = [],
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close-btn" onClick={onCancel}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {message && <p className="modal-message">{message}</p>}
          
          {type === 'input' && (
            <>
              <input
                type="text"
                className="modal-input"
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder="Enter text..."
                autoFocus
                onKeyPress={(e) => e.key === 'Enter' && onConfirm()}
              />
              {error && <p className="modal-error">{error}</p>}
              {success && <p className="modal-success">{success}</p>}
            </>
          )}

          {type === 'confirm' && error && (
            <p className="modal-error">{error}</p>
          )}
        </div>

        <div className="modal-footer">
          {buttons.length > 0 ? (
            buttons.map((btn, idx) => (
              <button
                key={idx}
                className={`modal-button ${btn.className}`}
                onClick={btn.onClick}
              >
                {btn.label}
              </button>
            ))
          ) : (
            <>
              <button
                className="modal-button modal-btn-secondary"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button
                className={`modal-button ${
                  type === 'confirm'
                    ? 'modal-btn-danger'
                    : 'modal-btn-primary'
                }`}
                onClick={onConfirm}
              >
                {type === 'confirm' ? 'Delete' : 'Confirm'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}