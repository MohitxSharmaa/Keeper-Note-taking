import React, { useState } from 'react';
import HomeTab from './HomeTab';
import NoteEditor from './NoteEditor';

const MainContent = ({ 
  data, 
  selectedFolder, 
  selectedNote, 
  onNoteSelect, 
  onDataChange, 
  onCreateNewNote,
  isHomeSelected, 
  isSidebarHidden 
}) => {
  const [editingNote, setEditingNote] = useState(null);
  const [originalNote, setOriginalNote] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [openedFromHome, setOpenedFromHome] = useState(false);
  const [previousState, setPreviousState] = useState(null);

  const defaultId = () => (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substr(2, 9));

  const handleQuickCreateNote = () => {
    const newNote = {
      id: defaultId(),
      title: 'Untitled Note',
      content: ''
    };
    
    // Store the current state before opening editor
    setPreviousState({
      isHomeSelected,
      selectedFolder,
      selectedNote,
      type: 'home'
    });
    
    setEditingNote(newNote);
    setOriginalNote(null);
    setIsCreatingNew(true);
    setOpenedFromHome(true);
  };

  const handleNoteClick = (noteId) => {
    onNoteSelect(noteId);
  };

  const handleAddNote = () => {
    const newNote = {
      id: defaultId(),
      title: 'Untitled Note',
      content: ''
    };

    // Store the current state before opening editor
    setPreviousState({
      isHomeSelected,
      selectedFolder,
      selectedNote,
      type: 'folder'
    });

    setEditingNote(newNote);
    setOriginalNote(null);
    setIsCreatingNew(true);
    setOpenedFromHome(false);
  };

  const handleEditNote = (note) => {
    // Store the current state before opening editor
    setPreviousState({
      isHomeSelected,
      selectedFolder,
      selectedNote,
      type: 'edit'
    });
    
    setEditingNote(note);
    setOriginalNote({ ...note });
    setIsCreatingNew(false);
    setOpenedFromHome(false);
  };

  const handleSaveNote = (updatedNote) => {
    console.log('handleSaveNote called with:', updatedNote);
    console.log('Content being saved:', updatedNote.content);
    console.log('isCreatingNew:', isCreatingNew);
    console.log('originalNote:', originalNote);
    console.log('selectedFolder:', selectedFolder);
    
    try {
      if (!updatedNote || !updatedNote.title) {
        console.error('Invalid note data:', updatedNote);
        return;
      }

      const newData = { ...data };
      console.log('Original data:', data);

      if (isCreatingNew) {
        console.log('Creating new note in folder:', selectedFolder);
        
        // Handle new note creation
        if (selectedFolder === 'general' || !selectedFolder || openedFromHome) {
          // Save to general notes
          if (!newData.generalNotes) {
            newData.generalNotes = [];
          }
          newData.generalNotes.push(updatedNote);
          console.log('Added to general notes:', newData.generalNotes);
        } else {
          // Save to specific folder
          const folderIndex = newData.folders.findIndex(f => f.name === selectedFolder);
          if (folderIndex !== -1) {
            if (!newData.folders[folderIndex].notes) {
              newData.folders[folderIndex].notes = [];
            }
            newData.folders[folderIndex].notes.push(updatedNote);
            console.log('Added to folder notes:', newData.folders[folderIndex].notes);
          } else {
            console.error('Folder not found:', selectedFolder);
            // Fallback to general notes if folder doesn't exist
            if (!newData.generalNotes) {
              newData.generalNotes = [];
            }
            newData.generalNotes.push(updatedNote);
          }
        }
      } else {
        console.log('Updating existing note');
        console.log('Looking for note with id:', originalNote.id);
        console.log('Available notes in current folder:', getCurrentNotes());
        
        // Handle existing note update
        if (selectedFolder === 'general' || !selectedFolder) {
          console.log('Searching in general notes for id:', originalNote.id);
          console.log('General notes:', newData.generalNotes);
          const noteIndex = newData.generalNotes.findIndex(n => n.id === originalNote.id);
          console.log('Found note at index:', noteIndex);
          if (noteIndex !== -1) {
            newData.generalNotes[noteIndex] = updatedNote;
            console.log('Updated general note at index:', noteIndex, 'with content:', updatedNote.content);
          } else {
            console.error('Note not found in general notes. Looking for id:', originalNote.id);
            console.error('Available notes:', newData.generalNotes.map(n => ({ id: n.id, title: n.title })));
          }
        } else {
          const folderIndex = newData.folders.findIndex(f => f.name === selectedFolder);
          if (folderIndex !== -1) {
            console.log('Searching in folder notes for id:', originalNote.id);
            console.log('Folder notes:', newData.folders[folderIndex].notes);
            const noteIndex = newData.folders[folderIndex].notes.findIndex(n => n.id === originalNote.id);
            console.log('Found note at index:', noteIndex);
            if (noteIndex !== -1) {
              newData.folders[folderIndex].notes[noteIndex] = updatedNote;
              console.log('Updated folder note at index:', noteIndex, 'with content:', updatedNote.content);
            } else {
              console.error('Note not found in folder. Looking for id:', originalNote.id);
              console.error('Available notes:', newData.folders[folderIndex].notes.map(n => ({ id: n.id, title: n.title })));
            }
          } else {
            console.error('Folder not found:', selectedFolder);
          }
        }
      }

      console.log('Final new data:', newData);
      
      // Update the data
      onDataChange(newData);
      
      // Clean up state
      setEditingNote(null);
      setOriginalNote(null);
      setIsCreatingNew(false);
      setOpenedFromHome(false);
      
      // Select the saved note
      onNoteSelect(updatedNote.id);
      
      console.log('Save completed successfully');
    } catch (error) {
      console.error('Error saving note:', error);
      console.error('Error stack:', error.stack);
    }
  };

  const handleCancelEdit = () => {
    console.log('handleCancelEdit called');
    console.log('Current state:', { isCreatingNew, openedFromHome, selectedNote });
    console.log('Previous state:', previousState);
    
    // Check if we're editing a note and if it has content
    if (editingNote) {
      const hasContent = editingNote.title.trim() || editingNote.content.trim();
      
      // If creating a new note with no content, discard it completely
      if (isCreatingNew && !hasContent) {
        console.log('Discarding empty new note');
        setEditingNote(null);
        setOriginalNote(null);
        setIsCreatingNew(false);
        
        // Restore previous state
        if (previousState) {
          console.log('Restoring previous state:', previousState);
          if (previousState.type === 'home') {
            // Return to home page
            onNoteSelect(null);
          } else if (previousState.type === 'folder') {
            // Return to folder view without note selection
            onNoteSelect(null);
          } else if (previousState.type === 'edit') {
            // Return to the note that was being edited
            onNoteSelect(previousState.selectedNote);
          }
        } else {
          // Fallback behavior
          if (openedFromHome) {
            console.log('Returning to homepage from cancel');
            setOpenedFromHome(false);
            onNoteSelect(null);
          } else if (isCreatingNew) {
            console.log('Canceling new note creation, clearing selection');
            onNoteSelect(null);
          } else {
            console.log('Canceling edit, keeping current selection:', selectedNote);
          }
        }
        
        setPreviousState(null);
        return;
      }
    }
    
    // Default cancel behavior
    setEditingNote(null);
    setOriginalNote(null);
    setIsCreatingNew(false);
    
    // Restore previous state
    if (previousState) {
      console.log('Restoring previous state (default):', previousState);
      if (previousState.type === 'home') {
        // Return to home page
        onNoteSelect(null);
      } else if (previousState.type === 'folder') {
        // Return to folder view without note selection
        onNoteSelect(null);
      } else if (previousState.type === 'edit') {
        // Return to the note that was being edited
        onNoteSelect(previousState.selectedNote);
      }
    } else {
      // Fallback behavior
      if (openedFromHome) {
        console.log('Returning to homepage from cancel');
        setOpenedFromHome(false);
        onNoteSelect(null);
      } else if (isCreatingNew) {
        console.log('Canceling new note creation, clearing selection');
        onNoteSelect(null);
      } else {
        console.log('Canceling edit, keeping current selection:', selectedNote);
      }
    }
    
    setPreviousState(null);
    console.log('Cancel completed');
  };

  const getCurrentNotes = () => {
    if (selectedFolder === 'general' || !selectedFolder) {
      return data.generalNotes || [];
    } else {
      const folder = data.folders.find(f => f.name === selectedFolder);
      return folder ? folder.notes : [];
    }
  };

  const getCurrentNote = () => {
    if (!selectedNote) return null;
    
    const notes = getCurrentNotes();
    return notes.find(note => note.id === selectedNote);
  };

  const getFolderTitle = () => {
    if (selectedFolder === 'general' || !selectedFolder) {
      return 'General Notes';
    }
    return selectedFolder;
  };

  const getNotePreview = (content) => {
    if (!content) return 'No content';
    const preview = content.replace(/\n/g, ' ').trim();
    return preview.length > 100 ? preview.substring(0, 100) + '...' : preview;
  };

  const getNoteDate = () => {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Show note editor if we're editing a note (either new or existing) - this takes priority
  if (editingNote) {
    return (
      <div className={`main-content ${isSidebarHidden ? 'sidebar-hidden' : ''}`}>
        <NoteEditor
          note={editingNote}
          onSave={handleSaveNote}
          onCancel={handleCancelEdit}
        />
      </div>
    );
  }

  // Show note editor if a note is selected
  if (selectedNote) {
    const currentNote = getCurrentNote();
    console.log('MainContent: selectedNote is set, currentNote:', currentNote);
    if (currentNote) {
      console.log('MainContent: Rendering NoteEditor with note:', currentNote);
      return (
        <div className={`main-content ${isSidebarHidden ? 'sidebar-hidden' : ''}`}>
          <NoteEditor
            note={currentNote}
            onSave={handleSaveNote}
            onCancel={handleCancelEdit}
          />
        </div>
      );
    }
  }

  // Show home tab if home is selected
  if (isHomeSelected) {
    return <HomeTab onQuickCreateNote={handleQuickCreateNote} />;
  }

  // Show folder view with modern notes list
  const currentNotes = getCurrentNotes();
  const isFolder = selectedFolder && selectedFolder !== 'general';
  
  return (
    <div className={`main-content ${isSidebarHidden ? 'sidebar-hidden' : ''}`}>
      <div className="folder-header-section">
        <h1 className="current-folder-title">{getFolderTitle()}</h1>
        <div className="folder-stats">
          <span className="note-count-badge">{currentNotes.length} notes</span>
        </div>
      </div>

      {/* Create Note button for folders only */}
      {isFolder && (
        <div className="notes-actions">
          <button className="add-note-btn" onClick={handleAddNote}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Create Note</span>
          </button>
        </div>
      )}

      {currentNotes.length > 0 ? (
        <div className="modern-notes-list">
          {currentNotes.map((note) => (
            <div
              key={note.id}
              className={`modern-note-item ${selectedNote === note.id ? 'selected' : ''}`}
              onClick={() => handleNoteClick(note.id)}
            >
              <div className="note-item-header">
                <div className="note-icon">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="note-content">
                  <h3 className="note-title">{note.title}</h3>
                  <p className="note-preview">{getNotePreview(note.content)}</p>
                </div>
                <div className="note-meta">
                  <span className="note-date">{getNoteDate()}</span>
                  <div className="note-actions">
                    <button 
                      className="note-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditNote(note);
                      }}
                      title="Edit note"
                    >
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="14" height="14">
                        <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 18.9391 21.7893 19.3142 21.4142C19.6893 21.0391 19.9 20.5304 19.9 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-notes-state">
          <div className="empty-notes-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="48" height="48">
              <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>No notes yet</h3>
          <p>Create your first note to get started</p>
        </div>
      )}
    </div>
  );
};

export default MainContent; 