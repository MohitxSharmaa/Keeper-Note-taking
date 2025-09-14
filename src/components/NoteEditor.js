import React, { useState, useEffect, useRef } from 'react';

function NoteEditor({ note, onSave, onCancel }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isBold, setIsBold] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [textColor, setTextColor] = useState('#1e293b');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [alignment, setAlignment] = useState('left');
  const [heading, setHeading] = useState('none');
  const [fontSize, setFontSize] = useState('16px');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const contentRef = useRef(null);
  const [internalContent, setInternalContent] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (note) {
      console.log('NoteEditor: Loading note:', note);
      console.log('NoteEditor: Note content:', note.content);
      setTitle(note.title);
      setContent(note.content);
      setInternalContent(note.content);
    } else {
      console.log('NoteEditor: No note provided, clearing content');
      setTitle('');
      setContent('');
      setInternalContent('');
    }
  }, [note]);

  // Initialize content when component mounts or content changes
  useEffect(() => {
    console.log('NoteEditor: Content useEffect triggered');
    console.log('NoteEditor: content value:', content);
    console.log('NoteEditor: contentRef.current:', contentRef.current);
    
    if (contentRef.current) {
      if (content && content.trim() !== '') {
        console.log('NoteEditor: Setting innerHTML to:', content);
        contentRef.current.innerHTML = content;
        setInternalContent(content);
      } else {
        console.log('NoteEditor: Content is empty or whitespace, setting default empty paragraph');
        contentRef.current.innerHTML = '<p><br></p>';
        setInternalContent('<p><br></p>');
      }
    }
  }, [content]);

  // Ensure content is properly initialized when component mounts
  useEffect(() => {
    console.log('NoteEditor: Component mount useEffect');
    if (contentRef.current && note) {
      console.log('NoteEditor: Note provided:', note);
      if (note.content && note.content.trim() !== '') {
        console.log('NoteEditor: Initializing with note content:', note.content);
        contentRef.current.innerHTML = note.content;
        setInternalContent(note.content);
      } else {
        console.log('NoteEditor: Note content is empty, setting default');
        contentRef.current.innerHTML = '<p><br></p>';
        setInternalContent('<p><br></p>');
      }
    }
  }, []); // Empty dependency array means this runs only once when component mounts

  // Additional initialization with delay to ensure DOM is ready
  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('NoteEditor: Delayed initialization');
      if (contentRef.current && note && note.content && note.content.trim() !== '') {
        console.log('NoteEditor: Delayed initialization with content:', note.content);
        contentRef.current.innerHTML = note.content;
        setInternalContent(note.content);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [note]);

  // Handle fullscreen mode body class
  useEffect(() => {
    if (isFullscreen) {
      document.body.classList.add('fullscreen-mode');
      document.documentElement.classList.add('fullscreen-mode');
    } else {
      document.body.classList.remove('fullscreen-mode');
      document.documentElement.classList.remove('fullscreen-mode');
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove('fullscreen-mode');
      document.documentElement.classList.remove('fullscreen-mode');
    };
  }, [isFullscreen]);

  // Save cursor position before formatting
  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      return selection.getRangeAt(0);
    }
    return null;
  };

  // Restore cursor position after formatting
  const restoreSelection = (range) => {
    if (range) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert('Please enter a title for your note.');
      return;
    }

    // Get the latest content directly from the DOM
    let finalContent = '';
    if (contentRef.current) {
      finalContent = contentRef.current.innerHTML;
      console.log('Raw HTML content from DOM:', finalContent);
    } else {
      finalContent = content;
      console.log('Using state content:', finalContent);
    }

    // Clean up the content - remove empty paragraphs and normalize
    if (finalContent) {
      // Remove empty paragraphs that might be created by the editor
      finalContent = finalContent.replace(/<p><br><\/p>/g, '');
      finalContent = finalContent.replace(/<p><\/p>/g, '');
      finalContent = finalContent.trim();
    }

    // Ensure we have content (even if it's just empty paragraphs)
    if (!finalContent || finalContent === '') {
      finalContent = '<p><br></p>'; // Empty paragraph to maintain structure
      console.log('Content was empty, setting default empty paragraph');
    }

    console.log('Final content to save:', finalContent);

    // Update state to keep it in sync
    setContent(finalContent);
    setInternalContent(finalContent);

    // Generate or preserve note id
    let noteId = note && note.id ? note.id : (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substr(2, 9));

    const noteToSave = {
      id: noteId,
      title: title.trim(),
      content: finalContent,
      date: new Date().toISOString()
    };

    console.log('Saving note with id:', noteToSave.id);
    console.log('Saving note with title:', noteToSave.title);
    console.log('Saving note with content length:', finalContent.length);
    console.log('Saving note with content preview:', finalContent.substring(0, 200) + '...');
    
    try {
      onSave(noteToSave);
      console.log('Note saved successfully!');
      // Show a brief success message
      const saveButton = document.querySelector('.editor-action-btn.primary');
      if (saveButton) {
        const originalText = saveButton.innerHTML;
        saveButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16"><path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg><span>Saved!</span>';
        setTimeout(() => {
          saveButton.innerHTML = originalText;
        }, 2000);
      }
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Failed to save note. Please try again.');
    }
  };

  const handleCancel = () => {
    if (title.trim() || content.trim()) {
      const confirmCancel = window.confirm('Are you sure you want to cancel? Your changes will be lost.');
      if (confirmCancel) {
        onCancel();
      }
    } else {
      onCancel();
    }
  };

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      handleSave();
    } else if (e.ctrlKey && e.key === 'b') {
      e.preventDefault();
      handleBold();
    } else if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
      handleUnderline();
    } else if (e.ctrlKey && e.key === 'i') {
      e.preventDefault();
      handleItalic();
    } else if (e.ctrlKey && e.key === 't') {
      e.preventDefault();
      handleStrikethrough();
    } else if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      handleInsertLink();
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      handleInsertList('unordered');
    } else if (e.ctrlKey && e.key === 'o') {
      e.preventDefault();
      handleInsertList('ordered');
    } else if (e.ctrlKey && e.key === '0') {
      e.preventDefault();
      handleHeading('none');
    } else if (e.ctrlKey && e.key === '1') {
      e.preventDefault();
      handleHeading('1');
    } else if (e.ctrlKey && e.key === '2') {
      e.preventDefault();
      handleHeading('2');
    } else if (e.ctrlKey && e.key === '3') {
      e.preventDefault();
      handleHeading('3');
    } else if (e.ctrlKey && e.key === 'f') {
      e.preventDefault();
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const contentElement = document.querySelector('.modern-note-content');
      if (contentElement) {
        contentElement.focus();
      }
    }
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Rich text formatting functions
  const execCommand = (command, value = null) => {
    const savedRange = saveSelection();
    document.execCommand(command, false, value);
    if (contentRef.current) {
      contentRef.current.focus();
      restoreSelection(savedRange);
      
      // Immediately update the content state after formatting
      const newContent = contentRef.current.innerHTML;
      setContent(newContent);
      setInternalContent(newContent);
    }
  };

  const handleBold = () => {
    execCommand('bold');
    setIsBold(!isBold);
  };

  const handleUnderline = () => {
    execCommand('underline');
    setIsUnderline(!isUnderline);
  };

  const handleItalic = () => {
    execCommand('italic');
    setIsItalic(!isItalic);
  };

  const handleStrikethrough = () => {
    execCommand('strikeThrough');
    setIsStrikethrough(!isStrikethrough);
  };

  const handleColorChange = (color) => {
    execCommand('foreColor', color);
    setTextColor(color);
    setShowColorPicker(false);
  };

  const handleBgColorChange = (color) => {
    execCommand('hiliteColor', color);
    setBackgroundColor(color);
    setShowBgColorPicker(false);
  };

  const handleAlignment = (align) => {
    execCommand(`justify${align.charAt(0).toUpperCase() + align.slice(1)}`);
    setAlignment(align);
  };

  const handleHeading = (level) => {
    if (level === 'none') {
      execCommand('formatBlock', '<p>');
    } else {
      execCommand('formatBlock', `<h${level}>`);
    }
    setHeading(level);
  };

  const handleFontSize = (size) => {
    execCommand('fontSize', size);
    setFontSize(size);
  };

  const handleInsertLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      execCommand('createLink', url);
    }
  };

  const handleInsertList = (type) => {
    execCommand(type === 'ordered' ? 'insertOrderedList' : 'insertUnorderedList');
  };

  const handleClearFormatting = () => {
    const savedRange = saveSelection();
    execCommand('removeFormat');
    restoreSelection(savedRange);
    
    // Reset all formatting states
    setIsBold(false);
    setIsUnderline(false);
    setIsItalic(false);
    setIsStrikethrough(false);
    setTextColor('#1e293b');
    setBackgroundColor('#ffffff');
    setAlignment('left');
    setHeading('none');
    setFontSize('16px');
  };

  const colorOptions = [
    '#1e293b', '#475569', '#64748b', '#94a3b8', '#cbd5e1',
    '#dc2626', '#ea580c', '#d97706', '#65a30d', '#16a34a',
    '#0d9488', '#0891b2', '#2563eb', '#7c3aed', '#dc2626',
    '#be185d', '#ec4899', '#f43f5e', '#f97316', '#eab308'
  ];

  return (
    <div className={`modern-note-editor ${isFullscreen ? 'fullscreen' : ''}`}>
      {/* Editor Header */}
      <div className="editor-header">
        <div className="editor-header-left">
          <div className="editor-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="20" height="20">
              <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="editor-info">
            <span className="editor-label">Editing Note</span>
            <span className="editor-date">{formatDate()}</span>
          </div>
        </div>
        <div className="editor-header-right">
          <button 
            className="editor-action-btn secondary" 
            onClick={() => setIsFullscreen(!isFullscreen)}
            title="Toggle Fullscreen (Ctrl+F)"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
              <path d="M8 3H5C4.46957 3 3.96086 3.21071 3.58579 3.58579C3.21071 3.96086 3 4.46957 3 5V8M21 8V5C21 4.46957 20.7893 3.96086 20.4142 3.58579C20.0391 3.21071 19.5304 3 19 3H16M16 21H19C19.5304 21 20.0391 20.7893 20.4142 20.4142C20.7893 20.0391 21 19.5304 21 19V16M8 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button 
            className="editor-action-btn secondary" 
            onClick={handleCancel}
            title="Cancel"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button 
            className="editor-action-btn primary" 
            onClick={handleSave}
            title="Save Note (Ctrl+S)"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
              <path d="M19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16L21 8V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17 21V13H7V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 3V8H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Save Note</span>
          </button>
        </div>
      </div>

      {/* Enhanced Rich Text Toolbar */}
      <div className="enhanced-toolbar">
        {/* Text Formatting Group */}
        <div className="toolbar-section">
          <div className="toolbar-group">
            <button 
              className={`toolbar-btn ${isBold ? 'active' : ''}`}
              onClick={handleBold}
              title="Bold (Ctrl+B)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M6 4H14C15.0609 4 16.0783 4.42143 16.8284 5.17157C17.5786 5.92172 18 6.93913 18 8C18 9.06087 17.5786 10.0783 16.8284 10.8284C16.0783 11.5786 15.0609 12 14 12H6V4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M6 12H15C16.0609 12 17.0783 12.4214 17.8284 13.1716C18.5786 13.9217 19 14.9391 19 16C19 17.0609 18.5786 18.0783 17.8284 18.8284C17.0783 19.5786 16.0609 20 15 20H6V12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className={`toolbar-btn ${isItalic ? 'active' : ''}`}
              onClick={handleItalic}
              title="Italic (Ctrl+I)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M14 3V17M3 12H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className={`toolbar-btn ${isUnderline ? 'active' : ''}`}
              onClick={handleUnderline}
              title="Underline (Ctrl+U)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M6 3V10C6 11.0609 6.42143 12.0783 7.17157 12.8284C7.92172 13.5786 8.93913 14 10 14C11.0609 14 12.0783 13.5786 12.8284 12.8284C13.5786 12.0783 14 11.0609 14 10V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 21H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className={`toolbar-btn ${isStrikethrough ? 'active' : ''}`}
              onClick={handleStrikethrough}
              title="Strikethrough (Ctrl+T)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M16 4C16 4 15 4 14 5C13 6 13 7 13 8C13 9 14 10 15 10H16C17 10 18 9 18 8C18 7 17 6 16 6H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 4C8 4 9 4 10 5C11 6 11 7 11 8C11 9 10 10 9 10H8C7 10 6 9 6 8C6 7 7 6 8 6H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 12H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Heading and Font Size Group */}
        <div className="toolbar-section">
          <div className="toolbar-group">
            <select 
              className="toolbar-select"
              value={heading}
              onChange={(e) => handleHeading(e.target.value)}
              title="Heading"
            >
              <option value="none">Normal Text</option>
              <option value="1">Heading 1</option>
              <option value="2">Heading 2</option>
              <option value="3">Heading 3</option>
            </select>
            <select 
              className="toolbar-select"
              value={fontSize}
              onChange={(e) => handleFontSize(e.target.value)}
              title="Font Size"
            >
              <option value="12px">12px</option>
              <option value="14px">14px</option>
              <option value="16px">16px</option>
              <option value="18px">18px</option>
              <option value="20px">20px</option>
              <option value="24px">24px</option>
              <option value="28px">28px</option>
              <option value="32px">32px</option>
            </select>
          </div>
        </div>

        {/* Text Alignment Group */}
        <div className="toolbar-section">
          <div className="toolbar-group">
            <button 
              className={`toolbar-btn ${alignment === 'left' ? 'active' : ''}`}
              onClick={() => handleAlignment('left')}
              title="Align Left"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M17 10H3M21 6H3M21 14H3M17 18H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className={`toolbar-btn ${alignment === 'center' ? 'active' : ''}`}
              onClick={() => handleAlignment('center')}
              title="Align Center"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M18 10H6M21 6H3M21 14H3M18 18H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className={`toolbar-btn ${alignment === 'right' ? 'active' : ''}`}
              onClick={() => handleAlignment('right')}
              title="Align Right"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M21 10H7M21 6H3M21 14H3M21 18H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className={`toolbar-btn ${alignment === 'justify' ? 'active' : ''}`}
              onClick={() => handleAlignment('justify')}
              title="Justify"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M21 10H3M21 6H3M21 14H3M21 18H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Color Group */}
        <div className="toolbar-section">
          <div className="toolbar-group">
            <div className="color-picker-container">
              <button 
                className="toolbar-btn color-btn"
                onClick={() => setShowColorPicker(!showColorPicker)}
                title="Text Color"
              >
                <div className="color-preview" style={{ backgroundColor: textColor }}></div>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showColorPicker && (
                <div className="color-picker-dropdown">
                  <div className="color-grid">
                    {colorOptions.map((color) => (
                      <button
                        key={color}
                        className="color-option"
                        style={{ backgroundColor: color }}
                        onClick={() => handleColorChange(color)}
                        title={color}
                      />
                    ))}
                  </div>
                  <input
                    type="color"
                    className="custom-color-input"
                    value={textColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                  />
                </div>
              )}
            </div>
            <div className="color-picker-container">
              <button 
                className="toolbar-btn color-btn"
                onClick={() => setShowBgColorPicker(!showBgColorPicker)}
                title="Background Color"
              >
                <div className="color-preview" style={{ backgroundColor: backgroundColor }}></div>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showBgColorPicker && (
                <div className="color-picker-dropdown">
                  <div className="color-grid">
                    {colorOptions.map((color) => (
                      <button
                        key={color}
                        className="color-option"
                        style={{ backgroundColor: color }}
                        onClick={() => handleBgColorChange(color)}
                        title={color}
                      />
                    ))}
                  </div>
                  <input
                    type="color"
                    className="custom-color-input"
                    value={backgroundColor}
                    onChange={(e) => handleBgColorChange(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Lists and Links Group */}
        <div className="toolbar-section">
          <div className="toolbar-group">
            <button 
              className="toolbar-btn"
              onClick={() => handleInsertList('unordered')}
              title="Bullet List (Ctrl+L)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M8 6H21M8 12H21M8 18H21M3 6H3.01M3 12H3.01M3 18H3.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className="toolbar-btn"
              onClick={() => handleInsertList('ordered')}
              title="Numbered List (Ctrl+O)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M10 6H21M10 12H21M10 18H21M4 6H4.01M4 12H4.01M4 18H4.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 6C4 6 5 6 5 7C5 8 4 8 4 9C4 10 5 10 5 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 15C4 15 5 15 5 16C5 17 4 17 4 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              className="toolbar-btn"
              onClick={handleInsertLink}
              title="Insert Link (Ctrl+K)"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M10 13A5 5 0 0 0 7.354 8.646L5.172 6.464A7 7 0 1 1 6.464 5.172L8.646 7.354A5 5 0 1 0 10 13Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M14 11A5 5 0 0 0 16.646 8.646L18.828 6.464A7 7 0 1 1 17.536 5.172L15.354 7.354A5 5 0 1 0 14 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Clear Formatting Group */}
        <div className="toolbar-section">
          <div className="toolbar-group">
            <button 
              className="toolbar-btn"
              onClick={handleClearFormatting}
              title="Clear Formatting"
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path d="M18.364 18.364A9 9 0 1 1 5.636 5.636A9 9 0 0 1 18.364 18.364Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M15 9L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="editor-content" style={{position: 'relative'}}>
        <div className="title-section">
          <input
            type="text"
            className="modern-note-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            placeholder="Enter note title..."
            autoFocus
          />
        </div>
        
        <div className="content-section">
          <div
            ref={contentRef}
            className="modern-note-content rich-text-editor"
            contentEditable
            style={{
              maxWidth: 'calc(100vw - 200px)',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
              whiteSpace: 'pre-wrap',
              overflowX: 'hidden',
              paddingRight: '24px',
              marginRight: '8px'
            }}
            onInput={(e) => {
              const newContent = e.target.innerHTML;
              console.log('Content changed:', newContent);
              setContent(newContent);
              setInternalContent(newContent);
            }}
            onChange={(e) => {
              const newContent = e.target.innerHTML;
              console.log('Content changed (onChange):', newContent);
              setContent(newContent);
              setInternalContent(newContent);
            }}
            onBlur={(e) => {
              // Also update content when focus is lost
              const newContent = e.target.innerHTML;
              if (newContent !== content) {
                console.log('Content updated on blur:', newContent);
                setContent(newContent);
                setInternalContent(newContent);
              }
            }}
            onPaste={(e) => {
              // Update content after paste
              setTimeout(() => {
                const newContent = e.target.innerHTML;
                console.log('Content updated after paste:', newContent);
                setContent(newContent);
                setInternalContent(newContent);
              }, 0);
            }}
            onKeyDown={handleKeyDown}
            suppressContentEditableWarning={true}
            placeholder="Start writing your note here... Use the toolbar above for formatting."
          />
        </div>
        {/* Floating Character/Word Count Overlay */}
        <div className="editor-count-overlay">
          <span className="char-count">{content.replace(/<[^>]*>/g, '').length} characters</span>
          <span className="word-count">{content.replace(/<[^>]*>/g, '').trim() ? content.replace(/<[^>]*>/g, '').trim().split(/\s+/).length : 0} words</span>
        </div>
      </div>
    </div>
  );
}

export default NoteEditor; 