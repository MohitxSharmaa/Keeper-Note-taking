import React from 'react';

function HomeTab({ onQuickCreateNote }) {
  return (
    <div className="home-tab">
      {/* Background Elements */}
      <div className="home-background">
        <div className="center-glow-orb"></div>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
          <div className="shape shape-6"></div>
          <div className="shape shape-7"></div>
          <div className="shape shape-8"></div>
          <div className="shape shape-9"></div>
          <div className="shape shape-10"></div>
        </div>
        <div className="gradient-overlay"></div>
        <div className="particles">
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
        </div>
        <div className="glow-orb"></div>
        <div className="glow-orb"></div>
        <div className="glow-orb"></div>
        <div className="wave-container">
          <div className="wave"></div>
          <div className="wave"></div>
          <div className="wave"></div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-icon">
            <div className="icon-container">
              <svg width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14,2 14,8 20,8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10,9 9,9 8,9" />
              </svg>
            </div>
          </div>
          <h1 className="hero-title">Welcome to Keeper</h1>
          <p className="hero-subtitle">Your personal space for thoughts, ideas, and memories</p>
          <div className="hero-badge">
            <span className="badge-text">Offline First • Secure • Fast</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <h2 className="section-title">Everything you need to stay organized</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5a2 2 0 0 0-2-2z" />
                <polyline points="3,7 12,13 21,7" />
              </svg>
            </div>
            <h3>Smart Organization</h3>
            <p>Create folders and organize your notes with ease. Keep everything in its right place.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <h3>Beautiful Design</h3>
            <p>Clean, modern interface that makes writing and reading notes a pleasure.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <h3>Secure & Private</h3>
            <p>Your notes stay on your device. No cloud storage, no data mining, just pure privacy.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <h3>Lightning Fast</h3>
            <p>Built for speed. Create, edit, and find your notes instantly without any lag.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
            <h3>Tab Management</h3>
            <p>Work with multiple notes simultaneously using our Chrome-like tab system.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <svg className="feature-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
                <line x1="16" y1="8" x2="2" y2="22" />
                <line x1="17.5" y1="15" x2="9" y2="15" />
              </svg>
            </div>
            <h3>Export & Backup</h3>
            <p>Export your notes as text files or save them to your local file system for backup.</p>
          </div>
        </div>
      </div>

      {/* Quick Start Section */}
      <div className="quick-start-section">
        <div className="quick-start-content">
          <h2 className="section-title">Get started in seconds</h2>
          <div className="steps-container">
            <div className="step-item">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Create Your First Note</h3>
                <p>Click the plus button below or navigate to General Notes to start writing</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Organize with Folders</h3>
                <p>Create folders in the sidebar to keep your notes organized by topic</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Work with Tabs</h3>
                <p>Open multiple notes in tabs for efficient multitasking</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button for Quick Note Creation */}
      <button 
        className="home-fab"
        onClick={onQuickCreateNote}
        aria-label="Create a new note in General Notes"
        title="Quick Create Note"
      >
        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}

export default HomeTab; 