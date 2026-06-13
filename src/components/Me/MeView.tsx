import React, { useState } from 'react';
import { useAppState } from '../../services/stateStore';

export const MeView: React.FC = () => {
  const { theme, toggleTheme, showToast } = useAppState();
  const [alertsEnabled, setAlertsEnabled] = useState(false);

  const handleAlertsToggle = () => {
    const nextVal = !alertsEnabled;
    setAlertsEnabled(nextVal);
    showToast(nextVal ? 'Predictions alerts enabled!' : 'Predictions alerts disabled.');
  };

  return (
    <div className="me-view-section fade-in">
      <h2 className="modal-title" style={{ marginBottom: '16px' }}>Account & Settings</h2>

      {/* Account Info Card */}
      <div className="me-card" style={{ background: 'var(--md-sys-color-primary-container)', color: 'var(--md-sys-color-on-primary-container)', border: 'none' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '4px' }}>Free MVP Access</h3>
        <p style={{ fontSize: '0.85rem', opacity: '0.9', lineHeight: '1.4' }}>
          Welcome! You are using the SureStake MVP. All prediction locks, early picks, and ledger logs are completely open and free.
        </p>
      </div>

      {/* Settings Options List */}
      <div className="me-card">
        <h3 className="section-title" style={{ marginBottom: '8px' }}>Preferences</h3>
        
        {/* Dark Mode Row */}
        <div className="me-row">
          <div>
            <div className="me-label">Dark Mode Theme</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--md-sys-color-on-surface-variant)' }}>
              Optimized for night viewing
            </div>
          </div>
          <label className="m3-switch">
            <input 
              type="checkbox" 
              checked={theme === 'dark'}
              onChange={toggleTheme}
            />
            <span className="switch-slider" />
          </label>
        </div>

        {/* Alerts Row */}
        <div className="me-row">
          <div>
            <div className="me-label">Instant Lock Notifications</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--md-sys-color-on-surface-variant)' }}>
              Notify me when a new 95%+ lock is published
            </div>
          </div>
          <label className="m3-switch">
            <input 
              type="checkbox" 
              checked={alertsEnabled}
              onChange={handleAlertsToggle}
            />
            <span className="switch-slider" />
          </label>
        </div>

        {/* System Version */}
        <div className="me-row">
          <div>
            <div className="me-label">Application Version</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--md-sys-color-on-surface-variant)' }}>
              SureStake Core Engine
            </div>
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--md-sys-color-outline)' }}>
            v1.0.0-mvp
          </span>
        </div>
      </div>

      {/* Legal & Gambling Responsibly Disclaimer */}
      <div className="why-card" style={{ backgroundColor: 'var(--md-sys-color-surface-container-low)', color: 'var(--md-sys-color-on-surface-variant)', border: '1px solid var(--md-sys-color-outline-variant)' }}>
        <h3 className="why-title" style={{ color: 'var(--md-sys-color-on-surface)', textTransform: 'none', fontSize: '0.95rem' }}>
          Disclaimer & Responsible Play
        </h3>
        <p style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
          SureStake is an informational dashboard and prediction consensus tool. We do not provide sports betting services, run betting pools, collect stakes, or maintain financial wallets.
        </p>
        <p style={{ fontSize: '0.82rem', lineHeight: '1.5', marginTop: '8px' }}>
          All odds shown are historical references. Users must place bets manually on licensed bookmakers (Sportybet, Bet9ja, etc.). Please gamble responsibly and only stake what you can afford to lose.
        </p>
      </div>
    </div>
  );
};
