import React, { useState, useRef } from 'react';
import { exportApi } from '../../services/api';
import './ExportImport.css';

interface ExportImportProps {
  onImportSuccess?: () => void;
}

const ExportImport: React.FC<ExportImportProps> = ({ onImportSuccess }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    imported_projects: number;
    imported_tasks: number;
    errors: string[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      setIsExporting(true);
      const blob = await exportApi.exportProjects(format);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `projects_export_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.endsWith('.json')) {
      alert('Please select a JSON file');
      return;
    }

    try {
      setIsImporting(true);
      setImportResult(null);
      
      const response = await exportApi.importProjects(file);
      
      if (!response.error && response.data) {
        setImportResult(response.data);
        if (onImportSuccess) {
          onImportSuccess();
        }
      }
      
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setIsImporting(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const dismissImportResult = () => {
    setImportResult(null);
  };

  return (
    <div className="export-import-container">
      <div className="export-import-header">
        <h3>📁 Data Management</h3>
        <p>Export your projects or import from a backup</p>
      </div>

      <div className="export-section">
        <h4>📤 Export Projects</h4>
        <div className="export-buttons">
          <button
            className="export-btn json-btn"
            onClick={() => handleExport('json')}
            disabled={isExporting}
          >
            {isExporting ? '⏳ Exporting...' : '📄 Export as JSON'}
          </button>
          <button
            className="export-btn csv-btn"
            onClick={() => handleExport('csv')}
            disabled={isExporting}
          >
            {isExporting ? '⏳ Exporting...' : '📊 Export as CSV'}
          </button>
        </div>
        <div className="export-info">
          <p><strong>JSON:</strong> Complete backup with all project and task data</p>
          <p><strong>CSV:</strong> Spreadsheet format for data analysis</p>
        </div>
      </div>

      <div className="import-section">
        <h4>📥 Import Projects</h4>
        <button
          className="import-btn"
          onClick={handleImportClick}
          disabled={isImporting}
        >
          {isImporting ? '⏳ Importing...' : '📁 Select JSON File'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        <div className="import-info">
          <p><strong>Note:</strong> Only JSON files exported from this app are supported</p>
          <p>Imported projects will be renamed if names conflict with existing projects</p>
        </div>
      </div>

      {importResult && (
        <div className="import-result">
          <div className="import-result-header">
            <h4>✅ Import Complete!</h4>
            <button className="dismiss-btn" onClick={dismissImportResult}>✕</button>
          </div>
          <div className="import-stats">
            <div className="stat-item">
              <span className="stat-number">{importResult.imported_projects}</span>
              <span className="stat-label">Projects Imported</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{importResult.imported_tasks}</span>
              <span className="stat-label">Tasks Imported</span>
            </div>
          </div>
          {importResult.errors.length > 0 && (
            <div className="import-errors">
              <h5>⚠️ Warnings:</h5>
              <ul>
                {importResult.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExportImport;
