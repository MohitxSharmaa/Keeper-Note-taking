import React from 'react';
import './LoadingSpinner.css';

function LoadingSpinner() {
  return (
    <div className="loading-spinner-backdrop">
      <div className="glow-loading-circle"></div>
      <div className="loading-text">Loading...</div>
    </div>
  );
}

export default LoadingSpinner; 