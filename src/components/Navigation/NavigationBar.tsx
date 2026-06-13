import React from 'react';
import { useAppState } from '../../services/stateStore';

export const NavigationBar: React.FC = () => {
  const { activeTab, setActiveTab } = useAppState();

  return (
    <nav className="bottom-nav">
      {/* Tab 1: Locks */}
      <button
        className={`nav-item ${activeTab === 'locks' ? 'active' : ''}`}
        onClick={() => setActiveTab('locks')}
        aria-label="Locks Tab"
      >
        <div className="nav-indicator">
          {/* Keyhole/Lock Icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <span>Locks</span>
      </button>

      {/* Tab 2: Ledger */}
      <button
        className={`nav-item ${activeTab === 'ledger' ? 'active' : ''}`}
        onClick={() => setActiveTab('ledger')}
        aria-label="Ledger Tab"
      >
        <div className="nav-indicator">
          {/* List/Audit Icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="9" y1="6" x2="20" y2="6"></line>
            <line x1="9" y1="12" x2="20" y2="12"></line>
            <line x1="9" y1="18" x2="20" y2="18"></line>
            <circle cx="4" cy="6" r="1"></circle>
            <circle cx="4" cy="12" r="1"></circle>
            <circle cx="4" cy="18" r="1"></circle>
          </svg>
        </div>
        <span>Ledger</span>
      </button>

      {/* Tab 3: Sources */}
      <button
        className={`nav-item ${activeTab === 'sources' ? 'active' : ''}`}
        onClick={() => setActiveTab('sources')}
        aria-label="Sources Tab"
      >
        <div className="nav-indicator">
          {/* Database/Network layers Icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
            <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path>
          </svg>
        </div>
        <span>Sources</span>
      </button>

      {/* Tab 4: Me */}
      <button
        className={`nav-item ${activeTab === 'me' ? 'active' : ''}`}
        onClick={() => setActiveTab('me')}
        aria-label="Me Tab"
      >
        <div className="nav-indicator">
          {/* Settings/User Icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </div>
        <span>Me</span>
      </button>
    </nav>
  );
};
