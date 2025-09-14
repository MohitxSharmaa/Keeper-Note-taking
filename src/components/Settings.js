import React, { useState, useEffect } from 'react';
import FileSystemService from '../services/FileSystemService';

function Settings({ onClose, isDarkTheme, onThemeToggle, onDirectoryChange }) {
  const [currentDirectory, setCurrentDirectory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [fontSize, setFontSize] = useState('medium');
  const [sidebarWidth, setSidebarWidth] = useState(240);

  useEffect(() => {
    setCurrentDirectory(FileSystemService.getCurrentDirectory());
    const savedFontSize = localStorage.getItem('keeperFontSize') || 'medium';
    const savedSidebarWidth = localStorage.getItem('keeperSidebarWidth') || '240';
    setFontSize(savedFontSize);
    setSidebarWidth(parseInt(savedSidebarWidth));
  }, []);

  const handleSelectDirectory = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await FileSystemService.requestDirectoryAccess();
      
      if (result.success) {
        setCurrentDirectory(result.directory);
        setSuccess(`Directory changed to: ${result.directory}`);
        if (onDirectoryChange) {
          onDirectoryChange(result.directory);
        }
      } else {
        setError(result.error || 'Failed to select directory');
      }
    } catch (err) {
      setError('An unexpected error occurred while selecting directory');
      console.error('Directory selection error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearDirectory = () => {
    FileSystemService.clearDirectoryAccess();
    setCurrentDirectory(null);
    setSuccess('Directory access cleared. Notes will only be saved locally.');
    if (onDirectoryChange) {
      onDirectoryChange(null);
    }
  };

  const handleThemeToggle = () => {
    onThemeToggle();
  };

  const handleFontSizeChange = (newSize) => {
    setFontSize(newSize);
    localStorage.setItem('keeperFontSize', newSize);
    document.documentElement.setAttribute('data-font-size', newSize);
  };

  const handleSidebarWidthChange = (newWidth) => {
    setSidebarWidth(newWidth);
    localStorage.setItem('keeperSidebarWidth', newWidth.toString());
    if (onDirectoryChange) {
      onDirectoryChange(null); // Trigger sidebar width update
    }
  };

  const handleAutoSaveToggle = () => {
    setAutoSaveEnabled(!autoSaveEnabled);
    localStorage.setItem('keeperAutoSave', (!autoSaveEnabled).toString());
  };

  const handleExportData = () => {
    const data = JSON.parse(localStorage.getItem('noteAppData') || '{"folders": [], "generalNotes": []}');
    FileSystemService.downloadData(data, 'keeper_notes_backup.txt');
    setSuccess('Notes exported successfully!');
  };

  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (file) {
      FileSystemService.importFromFile(file).then(result => {
        if (result.success) {
          localStorage.setItem('noteAppData', JSON.stringify(result.data));
          setSuccess(`Successfully imported ${result.importedCount} notes!`);
          window.location.reload(); // Reload to show imported data
        } else {
          setError(result.error);
        }
      });
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings? This will clear all preferences but keep your notes.')) {
      localStorage.removeItem('keeperFontSize');
      localStorage.removeItem('keeperSidebarWidth');
      localStorage.removeItem('keeperAutoSave');
      localStorage.removeItem('keeperDirectoryHandle');
      setFontSize('medium');
      setSidebarWidth(240);
      setAutoSaveEnabled(true);
      setCurrentDirectory(null);
      FileSystemService.clearDirectoryAccess();
      setSuccess('Settings reset successfully!');
    }
  };

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h2>⚙️ Settings</h2>
          <button className="settings-close-btn" onClick={onClose}>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="settings-content">
          {/* Theme Settings */}
          <div className="settings-section">
            <h3>🎨 Appearance</h3>
            <div className="setting-item">
              <label>Theme</label>
              <div className="theme-toggle-container">
                <button 
                  className={`theme-btn ${!isDarkTheme ? 'active' : ''}`}
                  onClick={() => !isDarkTheme || handleThemeToggle()}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                  Light
                </button>
                <button 
                  className={`theme-btn ${isDarkTheme ? 'active' : ''}`}
                  onClick={() => isDarkTheme || handleThemeToggle()}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
                  </svg>
                  Dark
                </button>
              </div>
            </div>

            <div className="setting-item">
              <label>Font Size</label>
              <select 
                value={fontSize} 
                onChange={(e) => handleFontSizeChange(e.target.value)}
                className="settings-select"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            <div className="setting-item">
              <label>Sidebar Width</label>
              <input 
                type="range" 
                min="200" 
                max="400" 
                value={sidebarWidth}
                onChange={(e) => handleSidebarWidthChange(parseInt(e.target.value))}
                className="settings-range"
              />
              <span className="range-value">{sidebarWidth}px</span>
            </div>
          </div>

          {/* Storage Settings */}
          <div className="settings-section">
            <h3>💾 Storage & Backup</h3>
            
            <div className="setting-item">
              <label>Auto Save</label>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={autoSaveEnabled}
                  onChange={handleAutoSaveToggle}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <label>Save Directory</label>
              <div className="directory-info">
                {currentDirectory ? (
                  <div className="current-directory-display">
                    <span className="directory-icon">📁</span>
                    <span className="directory-name">{currentDirectory}</span>
                  </div>
                ) : (
                  <span className="no-directory">No directory selected (local storage only)</span>
                )}
              </div>
              <div className="directory-actions">
                <button 
                  className="settings-btn primary"
                  onClick={handleSelectDirectory}
                  disabled={isLoading}
                >
                  {isLoading ? 'Selecting...' : 'Change Directory'}
                </button>
                {currentDirectory && (
                  <button 
                    className="settings-btn secondary"
                    onClick={handleClearDirectory}
                  >
                    Clear Directory
                  </button>
                )}
              </div>
            </div>

            <div className="setting-item">
              <label>Data Management</label>
              <div className="data-actions">
                <button 
                  className="settings-btn primary"
                  onClick={handleExportData}
                >
                  Export Notes
                </button>
                <label className="settings-btn secondary file-input-label">
                  Import Notes
                  <input 
                    type="file" 
                    accept=".txt"
                    onChange={handleImportData}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="settings-section">
            <h3>🔧 Advanced</h3>
            <div className="setting-item">
              <label>Reset Settings</label>
              <button 
                className="settings-btn danger"
                onClick={handleResetSettings}
              >
                Reset All Settings
              </button>
            </div>
          </div>

          {/* Status Messages */}
          {error && (
            <div className="settings-error">
              <span className="error-icon">❌</span>
              <span className="error-message">{error}</span>
            </div>
          )}
          
          {success && (
            <div className="settings-success">
              <span className="success-icon">✅</span>
              <span className="success-message">{success}</span>
            </div>
          )}
        </div>

        <div className="settings-footer">
          <button className="settings-btn primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings; 