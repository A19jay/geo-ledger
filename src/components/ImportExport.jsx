import React, { useRef } from 'react';
import { exportToJSON, exportToCSV, importFromJSON } from '../utils/storage';

/**
 * Import/Export Component
 */
export default function ImportExport({
  countries,
  onImport,
}) {
  const fileInputRef = useRef(null);

  const handleExportJSON = () => {
    exportToJSON(countries, 'geo-ledger-backup.json');
  };

  const handleExportCSV = () => {
    exportToCSV(countries, 'geo-ledger-data.csv');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await importFromJSON(file);
      if (Array.isArray(data) && data.length > 0) {
        onImport(data);
      } else {
        alert('Invalid data format. Please ensure file contains an array of countries.');
      }
    } catch (error) {
      alert(`Import failed: ${error.message}`);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="import-export-section">
      <div className="import-export-title">📥 Import / Export</div>
      <div className="import-export-buttons">
        <button className="btn btn-success" onClick={handleExportJSON}>
          💾 Export JSON
        </button>
        <button className="btn btn-success" onClick={handleExportCSV}>
          📊 Export CSV
        </button>
        <button className="btn btn-primary" onClick={handleImportClick}>
          📂 Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
}