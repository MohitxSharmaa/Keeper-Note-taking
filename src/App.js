import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import './fullscreen.css';
import './fullscreen-override.css';
import './fullscreen-fix.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import DirectorySelector from './components/DirectorySelector';
import Settings from './components/Settings';
import LoadingSpinner from './components/LoadingSpinner';
import FileSystemService from './services/FileSystemService';

function App() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('noteAppData');
    return saved ? JSON.parse(saved) : { folders: [], generalNotes: [] };
  });
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isHomeSelected, setIsHomeSelected] = useState(true);
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem('keeperSidebarWidth');
    return saved ? parseInt(saved) : 250;
  });
  const [navigationHistory, setNavigationHistory] = useState([]);
  const [currentNavigationIndex, setCurrentNavigationIndex] = useState(-1);
  const [showDirectorySelector, setShowDirectorySelector] = useState(false);
  const [selectedDirectory, setSelectedDirectory] = useState(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    const saved = localStorage.getItem('keeperTheme');
    return saved === 'dark';
  });
  const [showSettings, setShowSettings] = useState(false);

  // Define addNavigationEntry before it's used
  const addNavigationEntry = useCallback((entry) => {
    const newHistory = navigationHistory.slice(0, currentNavigationIndex + 1);
    newHistory.push(entry);
    setNavigationHistory(newHistory);
    setCurrentNavigationIndex(newHistory.length - 1);
  }, [navigationHistory, currentNavigationIndex]);

  // Load data from localStorage on component mount
  useEffect(() => {
    setTimeout(async () => {
      const savedData = localStorage.getItem('noteAppData');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        // Ensure generalNotes exists for backward compatibility
        if (!parsedData.generalNotes) {
          parsedData.generalNotes = [];
        }
        // Assign ids to notes that don't have one
        parsedData.generalNotes = parsedData.generalNotes.map(note => ({
          ...note,
          id: note.id || (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substr(2, 9))
        }));
        if (parsedData.folders) {
          parsedData.folders = parsedData.folders.map(folder => ({
            ...folder,
            notes: folder.notes ? folder.notes.map(note => ({
              ...note,
              id: note.id || (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substr(2, 9))
            })) : []
          }));
        }
        setData(parsedData);
      }
      
      // Load saved sidebar width
      const savedSidebarWidth = localStorage.getItem('keeperSidebarWidth');
      if (savedSidebarWidth) {
        setSidebarWidth(parseInt(savedSidebarWidth));
      }

      // Load theme preference
      const savedTheme = localStorage.getItem('keeperTheme');
      setIsDarkTheme(savedTheme === 'dark');

      // Load auto-save preference
      const savedAutoSave = localStorage.getItem('keeperAutoSave');
      setAutoSaveEnabled(savedAutoSave !== 'false');

      // Check if directory access is available
      const hasDirectory = FileSystemService.hasDirectoryAccess();
      if (hasDirectory) {
        setSelectedDirectory(FileSystemService.getCurrentDirectory());
        setAutoSaveEnabled(true);
        
        // Try to load data from file system
        try {
          const loadResult = await FileSystemService.loadData();
          if (loadResult.success && loadResult.data) {
            setData(loadResult.data);
          }
        } catch (error) {
          console.warn('Could not load from file system:', error);
        }
      } else {
        // Show directory selector on first visit
        const hasShownSelector = localStorage.getItem('keeperDirectorySelectorShown');
        if (!hasShownSelector) {
          setShowDirectorySelector(true);
        }
      }
      
      setLoading(false);
    }, 700); // 0.7s for effect, adjust as needed
  }, []);

  // Initialize navigation history with home page
  useEffect(() => {
    if (!loading && navigationHistory.length === 0) {
      addNavigationEntry({ type: 'home' });
    }
  }, [loading, navigationHistory.length, addNavigationEntry]);

  // Save data to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('noteAppData', JSON.stringify(data));
    
    // Auto-save to file system if directory is selected and auto-save is enabled
    if (autoSaveEnabled && FileSystemService.hasDirectoryAccess()) {
      FileSystemService.saveData(data).catch(error => {
        console.warn('Auto-save failed:', error);
      });
    }
  }, [data, autoSaveEnabled]);

  // Save sidebar width to localStorage
  useEffect(() => {
    localStorage.setItem('keeperSidebarWidth', sidebarWidth.toString());
  }, [sidebarWidth]);

  // Apply theme to body
  useEffect(() => {
    document.body.classList.toggle('dark-theme', isDarkTheme);
    localStorage.setItem('keeperTheme', isDarkTheme ? 'dark' : 'light');
  }, [isDarkTheme]);

  // Apply font size
  useEffect(() => {
    const savedFontSize = localStorage.getItem('keeperFontSize') || 'medium';
    document.documentElement.setAttribute('data-font-size', savedFontSize);
  }, []);

  const saveData = (newData) => {
    setData(newData);
  };

  const toggleSidebar = () => {
    setIsSidebarHidden(!isSidebarHidden);
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  const handleNavigateBack = () => {
    if (currentNavigationIndex > 0) {
      const newIndex = currentNavigationIndex - 1;
      setCurrentNavigationIndex(newIndex);
      const entry = navigationHistory[newIndex];
      navigateToEntry(entry);
    }
  };

  const handleNavigateForward = () => {
    if (currentNavigationIndex < navigationHistory.length - 1) {
      const newIndex = currentNavigationIndex + 1;
      setCurrentNavigationIndex(newIndex);
      const entry = navigationHistory[newIndex];
      navigateToEntry(entry);
    }
  };

  const navigateToEntry = (entry) => {
    if (entry.type === 'home') {
      setIsHomeSelected(true);
      setSelectedFolder(null);
      setSelectedNote(null);
    } else if (entry.type === 'folder') {
      setIsHomeSelected(false);
      setSelectedFolder(entry.folderName);
      setSelectedNote(null);
    } else if (entry.type === 'note') {
      setIsHomeSelected(false);
      setSelectedFolder(entry.folderName);
      setSelectedNote(entry.noteTitle);
    }
  };

  const handleDirectorySelected = (directory) => {
    setSelectedDirectory(directory);
    setAutoSaveEnabled(true);
    setShowDirectorySelector(false);
    localStorage.setItem('keeperDirectorySelectorShown', 'true');
    
    // Save current data to the selected directory
    FileSystemService.saveData(data).catch(error => {
      console.warn('Initial save failed:', error);
    });
  };

  const handleDirectorySelectorCancel = () => {
    setShowDirectorySelector(false);
    localStorage.setItem('keeperDirectorySelectorShown', 'true');
  };

  const handleSettingsOpen = () => {
    console.log('handleSettingsOpen called, setting showSettings to true');
    setShowSettings(true);
  };

  const handleSettingsClose = () => {
    setShowSettings(false);
  };

  const handleDirectoryChange = (directory) => {
    setSelectedDirectory(directory);
    if (directory) {
      setAutoSaveEnabled(true);
      // Save current data to the new directory
      FileSystemService.saveData(data).catch(error => {
        console.warn('Save to new directory failed:', error);
      });
    }
  };

  const handleHomeSelect = () => {
    setIsHomeSelected(true);
    setSelectedFolder(null);
    setSelectedNote(null);
    addNavigationEntry({ type: 'home' });
  };

  const handleFolderSelect = (folderName) => {
    setIsHomeSelected(false);
    setSelectedFolder(folderName);
    setSelectedNote(null);
    addNavigationEntry({ type: 'folder', folderName });
  };

  const handleNoteSelect = (noteTitle) => {
    setSelectedNote(noteTitle);
    addNavigationEntry({ 
      type: 'note', 
      folderName: selectedFolder || 'general', 
      noteTitle 
    });
  };

  const handleAddFolder = (folderName) => {
    const newData = {
      ...data,
      folders: [...data.folders, { name: folderName, notes: [] }]
    };
    setData(newData);
  };

  const handleRenameFolder = (oldName, newName) => {
    if (!newName.trim() || oldName === newName.trim()) {
      return; // No change or empty name
    }

    const newData = { ...data };
    const folderIndex = newData.folders.findIndex(f => f.name === oldName);
    
    if (folderIndex !== -1) {
      // Update the folder name
      newData.folders[folderIndex].name = newName.trim();
      setData(newData);
      
      // Update navigation if the renamed folder was selected
      if (selectedFolder === oldName) {
        setSelectedFolder(newName.trim());
        addNavigationEntry({ type: 'folder', folderName: newName.trim() });
      }
    }
  };

  const handleMoveNote = (noteTitle, fromFolder, toFolder) => {
    console.log(`Moving note "${noteTitle}" from "${fromFolder}" to "${toFolder}"`);
    
    const newData = { ...data };
    
    // Find the note in the source folder
    let noteToMove = null;
    
    if (fromFolder === 'general') {
      const noteIndex = newData.generalNotes?.findIndex(note => note.title === noteTitle);
      if (noteIndex !== -1) {
        noteToMove = newData.generalNotes[noteIndex];
        newData.generalNotes.splice(noteIndex, 1);
      }
    } else {
      const sourceFolder = newData.folders.find(f => f.name === fromFolder);
      if (sourceFolder) {
        const noteIndex = sourceFolder.notes.findIndex(note => note.title === noteTitle);
        if (noteIndex !== -1) {
          noteToMove = sourceFolder.notes[noteIndex];
          sourceFolder.notes.splice(noteIndex, 1);
        }
      }
    }
    
    if (!noteToMove) {
      console.error('Note not found in source folder');
      return;
    }
    
    // Add the note to the destination folder
    if (toFolder === 'general') {
      if (!newData.generalNotes) {
        newData.generalNotes = [];
      }
      newData.generalNotes.push(noteToMove);
    } else {
      const destFolder = newData.folders.find(f => f.name === toFolder);
      if (destFolder) {
        destFolder.notes.push(noteToMove);
      } else {
        console.error('Destination folder not found');
        return;
      }
    }
    
    setData(newData);
    
    // Update navigation if the moved note was selected
    if (selectedNote === noteTitle) {
      if (selectedFolder === fromFolder) {
        // If we were viewing the note in the source folder, update to destination folder
        setSelectedFolder(toFolder);
        addNavigationEntry({ type: 'note', folderName: toFolder, noteTitle });
      }
    }
    
    console.log('Note moved successfully');
  };

  const handleSidebarWidthChange = (newWidth) => {
    setSidebarWidth(newWidth);
  };

  const createNewNote = (note, isGeneralNote = true) => {
    // This function is now simplified since we don't need tab management
    // Just create the note and let MainContent handle the display
    const newData = { ...data };
    
    if (isGeneralNote) {
      if (!newData.generalNotes) {
        newData.generalNotes = [];
      }
      newData.generalNotes.push(note);
    }
    
    setData(newData);
    
    // Navigate to the appropriate section
    if (isGeneralNote) {
      setIsHomeSelected(false);
      setSelectedFolder('general');
      setSelectedNote(note.title);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="App">
      <Navbar 
        onSidebarToggle={toggleSidebar}
        isSidebarHidden={isSidebarHidden}
        onNavigateBack={handleNavigateBack}
        onNavigateForward={handleNavigateForward}
        canGoBack={currentNavigationIndex > 0}
        canGoForward={currentNavigationIndex < navigationHistory.length - 1}
        onSettingsOpen={handleSettingsOpen}
      />
      <div className={`container ${isSidebarHidden ? 'sidebar-hidden' : ''}`}>
        <Sidebar 
          folders={data.folders}
          generalNotes={data.generalNotes || []}
          selectedFolder={selectedFolder}
          onFolderSelect={handleFolderSelect}
          onAddFolder={handleAddFolder}
          onRenameFolder={handleRenameFolder}
          onNoteSelect={handleNoteSelect}
          selectedNote={selectedNote}
          onHomeSelect={handleHomeSelect}
          isHomeSelected={isHomeSelected}
          width={sidebarWidth}
          onWidthChange={handleSidebarWidthChange}
          isHidden={isSidebarHidden}
          onMoveNote={handleMoveNote}
        />
        <MainContent 
          data={data}
          selectedFolder={selectedFolder}
          selectedNote={selectedNote}
          onNoteSelect={handleNoteSelect}
          onDataChange={saveData}
          onCreateNewNote={createNewNote}
          isHomeSelected={isHomeSelected}
          isSidebarHidden={isSidebarHidden}
        />
      </div>
      
      {showDirectorySelector && (
        <DirectorySelector
          onDirectorySelected={handleDirectorySelected}
          onCancel={handleDirectorySelectorCancel}
        />
      )}
      
      {showSettings && (
        <Settings
          onClose={handleSettingsClose}
          isDarkTheme={isDarkTheme}
          onThemeToggle={toggleTheme}
          onDirectoryChange={handleDirectoryChange}
          selectedDirectory={selectedDirectory}
        />
      )}
    </div>
  );
}

export default App; 