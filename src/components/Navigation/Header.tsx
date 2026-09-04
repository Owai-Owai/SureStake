import React from 'react';
import { useAppState } from '../../services/stateStore';

export const Header: React.FC = () => {
  const { theme, toggleTheme, setActiveTab } = useAppState();

  return (
    <header className="app-header">
      <div className="header-brand" onClick={() => setActiveTab('locks')} style={{ cursor: 'pointer' }}>
        {/* Custom SVG logo representing accuracy and checking (a shield with checkmark) */}
        <svg className="logo-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-2 14.5l-3.5-3.5 1.41-1.41L10 13.67l5.59-5.59 1.41 1.41-7 7z" />
        </svg>
        <span className="brand-text">SureStake</span>
        <span className="tagline-badge">Predictions must be verified</span>
      </div>

      <div className="header-actions">
        {/* Theme Toggle Button */}
        <button 
          className="icon-btn" 
          onClick={toggleTheme} 
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            /* Sun Icon */
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4"></circle>
              <line x1="12" y1="2" x2="12" y2="4"></line>
              <line x1="12" y1="20" x2="12" y2="22"></line>
              <line x1="4.93" y1="4.93" x2="6.34" y2="6.34"></line>
              <line x1="17.66" y1="17.66" x2="19.07" y2="19.07"></line>
              <line x1="2" y1="12" x2="4" y2="12"></line>
              <line x1="20" y1="12" x2="22" y2="12"></line>
              <line x1="6.34" y1="17.66" x2="4.93" y2="19.07"></line>
              <line x1="19.07" y1="4.93" x2="17.66" y2="6.34"></line>
            </svg>
          ) : (
            /* Moon Icon */
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
            </svg>
          )}
        </button>

        {/* Profile/Me Tab Shortcut */}
        <button 
          className="icon-btn" 
          onClick={() => setActiveTab('me')} 
          aria-label="Settings"
          title="Account & Settings"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </button>
      </div>
    </header>
  );
};
