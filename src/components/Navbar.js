import React from 'react';

function Navbar({ 
  onSidebarToggle, 
  isSidebarHidden,
  onNavigateBack,
  onNavigateForward,
  canGoBack,
  canGoForward,
  onSettingsOpen
}) {
  
  const handleKeyPress = (event, action) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-left">
        <button 
          className={`sidebar-toggle-btn ${isSidebarHidden ? 'rotated' : ''}`} 
          onClick={onSidebarToggle} 
          onKeyDown={(e) => handleKeyPress(e, onSidebarToggle)}
          aria-label={`${isSidebarHidden ? 'Show' : 'Hide'} sidebar navigation`}
          aria-expanded={!isSidebarHidden}
          aria-controls="sidebar"
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>
        
        {/* Navigation Buttons */}
        <div className="navbar-navigation" role="group" aria-label="Navigation controls">
          <button 
            className={`navbar-icon-btn nav-btn ${!canGoBack ? 'disabled' : ''}`}
            onClick={onNavigateBack}
            onKeyDown={(e) => handleKeyPress(e, onNavigateBack)}
            disabled={!canGoBack}
            aria-label="Go back to previous page"
            aria-describedby={!canGoBack ? "back-disabled" : undefined}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <button 
            className={`navbar-icon-btn nav-btn ${!canGoForward ? 'disabled' : ''}`}
            onClick={onNavigateForward}
            onKeyDown={(e) => handleKeyPress(e, onNavigateForward)}
            disabled={!canGoForward}
            aria-label="Go forward to next page"
            aria-describedby={!canGoForward ? "forward-disabled" : undefined}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        
        <span className="navbar-title" role="heading" aria-level="1">Keeper</span>
      </div>
      
      <div className="navbar-right" role="group" aria-label="Application controls">
        <button 
          className="navbar-icon-btn settings-btn"
          onClick={() => {
            console.log('Settings button clicked!');
            onSettingsOpen();
          }} 
          onKeyDown={(e) => handleKeyPress(e, () => {
            console.log('Settings button key pressed!');
            onSettingsOpen();
          })}
          aria-label="Open application settings and preferences"
          aria-haspopup="dialog"
          aria-expanded="false"
        >
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09c0 .66.39 1.26 1 1.51a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09c0 .66.39 1.26 1 1.51H21a2 2 0 0 1 0 4h-.09c-.66 0-1.26.39-1.51 1z" />
          </svg>
        </button>
      </div>
      
      {/* Hidden accessibility descriptions */}
      <div id="back-disabled" className="sr-only">
        Back navigation is not available
      </div>
      <div id="forward-disabled" className="sr-only">
        Forward navigation is not available
      </div>
    </nav>
  );
}

export default Navbar; 