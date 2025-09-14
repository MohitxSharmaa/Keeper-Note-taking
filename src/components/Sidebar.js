import React, { useState, useRef, useEffect } from 'react';

function Sidebar({ 
  folders, 
  generalNotes,
  selectedFolder, 
  onFolderSelect, 
  onAddFolder,
  onRenameFolder,
  onNoteSelect, 
  selectedNote,
  onHomeSelect,
  isHomeSelected,
  width,
  onWidthChange,
  isHidden,
  onMoveNote
}) {
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [showAddFolder, setShowAddFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingFolder, setRenamingFolder] = useState(null);
  const [newFolderNameForRename, setNewFolderNameForRename] = useState('');
  const [isResizing, setIsResizing] = useState(false);
  const [folderTimeout, setFolderTimeout] = useState(null);
  const [draggedNote, setDraggedNote] = useState(null);
  const [dragOverFolder, setDragOverFolder] = useState(null);
  const [animatingFolders, setAnimatingFolders] = useState(new Set());
  const sidebarRef = useRef(null);
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, type: null, folder: null, note: null });

  const toggleFolder = (folderName) => {
    const newExpanded = new Set(expandedFolders);
    const newAnimating = new Set(animatingFolders);
    
    if (newExpanded.has(folderName)) {
      // Collapsing
      newExpanded.delete(folderName);
      newAnimating.add(folderName);
      setAnimatingFolders(newAnimating);
      
      // Remove animating state after animation completes
      setTimeout(() => {
        setAnimatingFolders(prev => {
          const updated = new Set(prev);
          updated.delete(folderName);
          return updated;
        });
      }, 400);
    } else {
      // Expanding
      newExpanded.add(folderName);
      newAnimating.add(folderName);
      setAnimatingFolders(newAnimating);
      
      // Remove animating state after animation completes
      setTimeout(() => {
        setAnimatingFolders(prev => {
          const updated = new Set(prev);
          updated.delete(folderName);
          return updated;
        });
      }, 400);
    }
    
    setExpandedFolders(newExpanded);
  };

  // Auto-expand folder when it's selected and has notes
  useEffect(() => {
    if (selectedFolder && selectedFolder !== 'general') {
      const folder = folders.find(f => f.name === selectedFolder);
      if (folder && folder.notes.length > 0 && !expandedFolders.has(selectedFolder)) {
        toggleFolder(selectedFolder);
      }
    }
  }, [selectedFolder, folders]);

  const handleShowAddFolder = () => {
    // Clear any existing timeout
    if (folderTimeout) {
      clearTimeout(folderTimeout);
    }
    
    setShowAddFolder(true);
    setNewFolderName('');
    
    // Set 5-second timeout to auto-hide
    const timeout = setTimeout(() => {
      setShowAddFolder(false);
      setNewFolderName('');
    }, 5000);
    
    setFolderTimeout(timeout);
  };

  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      onAddFolder(newFolderName.trim());
      setNewFolderName('');
      setShowAddFolder(false);
      
      // Clear timeout when folder is added
      if (folderTimeout) {
        clearTimeout(folderTimeout);
        setFolderTimeout(null);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddFolder();
    } else if (e.key === 'Escape') {
      setShowAddFolder(false);
      setNewFolderName('');
      
      // Clear timeout when cancelled
      if (folderTimeout) {
        clearTimeout(folderTimeout);
        setFolderTimeout(null);
      }
    }
  };

  const handleInputChange = (e) => {
    setNewFolderName(e.target.value);
    
    // Reset the 5-second timeout when user types
    if (folderTimeout) {
      clearTimeout(folderTimeout);
    }
    
    const timeout = setTimeout(() => {
      setShowAddFolder(false);
      setNewFolderName('');
    }, 5000);
    
    setFolderTimeout(timeout);
  };

  // Rename folder handlers
  const handleStartRename = (folder) => {
    setRenamingFolder(folder);
    setNewFolderNameForRename(folder.name);
    handleCloseContextMenu();
  };

  const handleRenameFolder = () => {
    if (newFolderNameForRename.trim() && renamingFolder) {
      onRenameFolder(renamingFolder.name, newFolderNameForRename.trim());
      setRenamingFolder(null);
      setNewFolderNameForRename('');
    }
  };

  const handleRenameKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleRenameFolder();
    } else if (e.key === 'Escape') {
      setRenamingFolder(null);
      setNewFolderNameForRename('');
    }
  };

  const handleRenameInputChange = (e) => {
    setNewFolderNameForRename(e.target.value);
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      
      const newWidth = e.clientX;
      const minWidth = 200;
      const maxWidth = 400;
      
      if (newWidth >= minWidth && newWidth <= maxWidth) {
        onWidthChange(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, onWidthChange]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (folderTimeout) {
        clearTimeout(folderTimeout);
      }
    };
  }, [folderTimeout]);

  // Drag and Drop Handlers
  const handleDragStart = (e, noteId, folderName) => {
    const note = (folderName === 'general' ? generalNotes : (folders.find(f => f.name === folderName)?.notes || [])).find(n => n.id === noteId);
    setDraggedNote({ id: noteId, folder: folderName });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', noteId);
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    console.log('Drag end');
    setDraggedNote(null);
    setDragOverFolder(null);
    e.target.style.opacity = '1';
  };

  const handleDragOver = (e, folderName) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    // Only allow dropping on folders (not on notes or other elements)
    if (e.target.closest('.folder-header') || e.target.closest('.sidebar-general-btn')) {
      setDragOverFolder(folderName);
    }
  };

  const handleDragLeave = (e) => {
    // Only clear if we're leaving the folder area completely
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverFolder(null);
    }
  };

  const handleDrop = (e, toFolder) => {
    e.preventDefault();
    console.log('Drop on folder:', toFolder);
    
    if (draggedNote && draggedNote.folder !== toFolder) {
      console.log(`Moving note "${draggedNote.id}" from "${draggedNote.folder}" to "${toFolder}"`);
      onMoveNote(draggedNote.id, draggedNote.folder, toFolder);
    }
    
    setDraggedNote(null);
    setDragOverFolder(null);
  };

  // Get general notes count
  const generalNotesCount = generalNotes?.length || 0;

  // Context menu handlers
  const handleContextMenu = (e, type, folder, note) => {
    e.preventDefault();
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      type, // 'folder' or 'note'
      folder,
      note
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenu({ visible: false, x: 0, y: 0, type: null, folder: null, note: null });
  };

  useEffect(() => {
    if (!contextMenu.visible) return;
    const handleClick = (e) => {
      handleCloseContextMenu();
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [contextMenu.visible]);

  // Action handlers (implement actual logic as needed)
  const handleDelete = () => {
    alert(`Delete ${contextMenu.type}: ${contextMenu.type === 'folder' ? contextMenu.folder.name : contextMenu.note.title}`);
    handleCloseContextMenu();
  };
  const handleCopy = () => {
    alert(`Copy ${contextMenu.type}: ${contextMenu.type === 'folder' ? contextMenu.folder.name : contextMenu.note.title}`);
    handleCloseContextMenu();
  };
  const handleCut = () => {
    alert(`Cut ${contextMenu.type}: ${contextMenu.type === 'folder' ? contextMenu.folder.name : contextMenu.note.title}`);
    handleCloseContextMenu();
  };

  return (
    <div 
      className={`sidebar ${isHidden ? 'hidden' : ''}`} 
      ref={sidebarRef} 
      style={{ width: `${width}px` }}
    >
      <h2>Keeper</h2>
      
      {/* Home Tab */}
      <div className="sidebar-section">
        <button 
          className={`sidebar-home-btn ${isHomeSelected ? 'selected' : ''}`}
          onClick={onHomeSelect}
        >
          <div className="home-icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="home-label">Homepage</span>
        </button>
      </div>

      {/* General Notes Section */}
      <div className="sidebar-section">
        <div className="folder-header-container">
          <button 
            className={`folder-header ${selectedFolder === 'general' ? 'selected' : ''} ${dragOverFolder === 'general' ? 'drag-over' : ''}`}
            onClick={() => onFolderSelect('general')}
            onDragOver={(e) => handleDragOver(e, 'general')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'general')}
          >
            <button
              className={`folder-toggle ${expandedFolders.has('general') ? 'expanded' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder('general');
              }}
              title={expandedFolders.has('general') ? 'Collapse general notes' : 'Expand general notes'}
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="12" height="12">
                <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            
            <div className="general-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            
            <span className="folder-name">General Notes</span>
            <span className="note-count">({generalNotesCount})</span>
          </button>
        </div>
        
        {/* General Notes List */}
        {expandedFolders.has('general') && (
          <div className={`folder-notes-container ${animatingFolders.has('general') ? 'expanding' : 'expanded'}`}>
            <ul className="note-list-in-sidebar">
              {generalNotesCount > 0 ? (
                generalNotes.map((note, index) => (
                  <li key={note.id} className="sidebar-note-item-container" style={{ animationDelay: `${index * 50}ms` }}
                    onContextMenu={(e) => handleContextMenu(e, 'note', { name: 'general' }, note)}
                  >
                    <button
                      className={`sidebar-note-item ${selectedNote === note.id && selectedFolder === 'general' ? 'selected' : ''}`}
                      onClick={() => onNoteSelect(note.id)}
                      title={note.title}
                      draggable
                      onDragStart={(e) => handleDragStart(e, note.id, 'general')}
                      onDragEnd={handleDragEnd}
                    >
                      <div className="note-icon-wrapper">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="12" height="12">
                          <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <span className="note-title">{note.title}</span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="empty-folder-message">
                  <span>No notes in general</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Folders Section */}
      <div className="sidebar-section">
        <div className="folders-header">
          <h3>Folders</h3>
        </div>

        {/* Add Folder Button */}
        <div className="add-folder-section">
          <button 
            className="add-folder-btn"
            onClick={handleShowAddFolder}
            title="Add new folder"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* Add Folder Input */}
        {showAddFolder && (
          <div className="add-folder-inline">
            <input
              type="text"
              value={newFolderName}
              onChange={handleInputChange}
              onKeyDown={handleKeyPress}
              placeholder="Enter folder name..."
              autoFocus
            />
            <button onClick={handleAddFolder}>Add</button>
          </div>
        )}

        {/* Folders List */}
        <div className="folder-list">
          {folders.filter(folder => folder.name !== 'General Notes').map((folder) => (
            <div key={folder.name} className="folder-item">
              {/* Folder Header with Toggle */}
              <div className="folder-header-container"
                onContextMenu={(e) => handleContextMenu(e, 'folder', folder, null)}
              >
                <button
                  className={`folder-header ${selectedFolder === folder.name ? 'selected' : ''} ${dragOverFolder === folder.name ? 'drag-over' : ''}`}
                  onClick={() => onFolderSelect(folder.name)}
                  onDragOver={(e) => handleDragOver(e, folder.name)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, folder.name)}
                >
                  <button
                    className={`folder-toggle ${expandedFolders.has(folder.name) ? 'expanded' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFolder(folder.name);
                    }}
                    title={expandedFolders.has(folder.name) ? 'Collapse folder' : 'Expand folder'}
                  >
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="12" height="12">
                      <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  
                  <div className="folder-icon-wrapper">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                      <path d="M3 7V19C3 19.5304 3.21071 20.0391 3.58579 20.4142C3.96086 20.7893 4.46957 21 5 21H19C19.5304 21 20.0391 20.7893 20.4142 20.4142C20.7893 20.0391 21 19.5304 21 19V9C21 8.46957 20.7893 7.96086 20.4142 7.58579C20.0391 7.21071 19.5304 7 19 7H13L11 5H5C4.46957 5 3.96086 5.21071 3.58579 5.58579C3.21071 5.96086 3 6.46957 3 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  
                  <span className="folder-name">{folder.name}</span>
                  <span className="note-count">({folder.notes.length})</span>
                </button>
              </div>
              
              {/* Rename Folder Input */}
              {renamingFolder && renamingFolder.name === folder.name && (
                <div className="add-folder-inline">
                  <input
                    type="text"
                    value={newFolderNameForRename}
                    onChange={handleRenameInputChange}
                    onKeyDown={handleRenameKeyPress}
                    placeholder="Enter new folder name..."
                    autoFocus
                  />
                  <button onClick={handleRenameFolder}>Rename</button>
                </div>
              )}
              
              {/* Notes List within Folder */}
              {expandedFolders.has(folder.name) && (
                <div className={`folder-notes-container ${animatingFolders.has(folder.name) ? 'expanding' : 'expanded'}`}>
                  <ul className="note-list-in-sidebar">
                    {folder.notes.length > 0 ? (
                      folder.notes.map((note, index) => (
                        <li key={note.id} className="sidebar-note-item-container" style={{ animationDelay: `${index * 50}ms` }}
                          onContextMenu={(e) => handleContextMenu(e, 'note', folder, note)}
                        >
                          <button
                            className={`sidebar-note-item ${selectedNote === note.id && selectedFolder === folder.name ? 'selected' : ''}`}
                            onClick={() => onNoteSelect(note.id)}
                            title={note.title}
                            draggable
                            onDragStart={(e) => handleDragStart(e, note.id, folder.name)}
                            onDragEnd={handleDragEnd}
                          >
                            <div className="note-icon-wrapper">
                              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="12" height="12">
                                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </div>
                            <span className="note-title">{note.title}</span>
                          </button>
                        </li>
                      ))
                    ) : (
                      <li className="empty-folder-message">
                        <span>No notes in this folder</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          ))}
          
          {/* Empty state for folders */}
          {folders.filter(folder => folder.name !== 'General Notes').length === 0 && (
            <div className="empty-folders-message">
              <span>No folders yet</span>
              <p>Create your first folder to organize your notes</p>
            </div>
          )}
        </div>
      </div>

      {/* Resize Handle */}
      <div 
        className="sidebar-resize-handle"
        onMouseDown={handleMouseDown}
      >
        <div className="resize-indicator"></div>
      </div>

      {/* Context Menu Dialog */}
      {contextMenu.visible && (
        <div
          className="sidebar-context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x, position: 'fixed', zIndex: 9999 }}
          onClick={e => e.stopPropagation()}
        >
          {contextMenu.type === 'folder' && (
            <button className="context-menu-item" onClick={() => handleStartRename(contextMenu.folder)}>Rename</button>
          )}
          <button className="context-menu-item" onClick={handleDelete}>Delete</button>
          <button className="context-menu-item" onClick={handleCopy}>Copy</button>
          <button className="context-menu-item" onClick={handleCut}>Cut</button>
        </div>
      )}
    </div>
  );
}

export default Sidebar; 