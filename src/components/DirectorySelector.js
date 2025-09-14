import React, { useState, useEffect } from 'react';
import FileSystemService from '../services/FileSystemService';

function DirectorySelector({ onDirectorySelected, onCancel }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentDirectory, setCurrentDirectory] = useState(null);

  useEffect(() => {
    setIsSupported(FileSystemService.isFileSystemSupported());
    const savedDir = FileSystemService.getCurrentDirectory();
    if (savedDir) {
      setCurrentDirectory(savedDir);
    }
  }, []);

  const handleSelectDirectory = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await FileSystemService.requestDirectoryAccess();
      
      if (result.success) {
        setCurrentDirectory(result.directory);
        onDirectorySelected(result.directory);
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

  const handleUseCurrentDirectory = () => {
    if (currentDirectory) {
      onDirectorySelected(currentDirectory);
    }
  };

  if (!isSupported) {
    return (
      <div className="directory-selector-overlay">
        <div className="directory-selector-modal">
          <div className="directory-selector-header">
            <h2>⚠️ Browser Not Supported</h2>
          </div>
          <div className="directory-selector-content">
            <p>Your browser doesn't support the File System Access API, which is required for saving notes to your desktop.</p>
            <p>Please use a modern browser like Chrome, Edge, or Firefox to enable this feature.</p>
            <div className="directory-selector-actions">
              <button 
                className="directory-selector-btn secondary"
                onClick={onCancel}
              >
                Continue Without Desktop Saving
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="directory-selector-overlay">
      <div className="directory-selector-modal">
        <div className="directory-selector-header">
          <h2>📁 Choose Save Location</h2>
          <p>Select where you want to save your notes and folders</p>
        </div>
        
        <div className="directory-selector-content">
          {currentDirectory && (
            <div className="current-directory">
              <h3>Current Directory:</h3>
              <div className="directory-path">
                <span className="directory-icon">📁</span>
                <span className="directory-name">{currentDirectory}</span>
              </div>
              <button 
                className="directory-selector-btn primary"
                onClick={handleUseCurrentDirectory}
              >
                Use Current Directory
              </button>
            </div>
          )}
          
          <div className="directory-options">
            <h3>Select New Directory:</h3>
            <p>Choose a folder on your computer where notes will be saved</p>
            
            <button 
              className="directory-selector-btn primary"
              onClick={handleSelectDirectory}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="loading-spinner"></span>
                  Selecting Directory...
                </>
              ) : (
                <>
                  <span className="folder-icon">📂</span>
                  Choose Directory
                </>
              )}
            </button>
          </div>
          
          {error && (
            <div className="directory-error">
              <span className="error-icon">❌</span>
              <span className="error-message">{error}</span>
            </div>
          )}
          
          <div className="directory-info">
            <h4>How it works:</h4>
            <ul>
              <li>Your notes will be saved as text files in the selected directory</li>
              <li>Folders will be created as subdirectories</li>
              <li>Data is automatically backed up to your chosen location</li>
              <li>You can access your notes even when offline</li>
            </ul>
          </div>
        </div>
        
        <div className="directory-selector-actions">
          <button 
            className="directory-selector-btn secondary"
            onClick={onCancel}
          >
            Skip for Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default DirectorySelector; 