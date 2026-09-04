import React from 'react';
import { isDemoMode, sources } from '../../services/predictionData';

export const SourcesView: React.FC = () => {
  return (
    <div className="sources-view-section fade-in">
      <h2 className="modal-title" style={{ marginBottom: '8px' }}>Where Predictions Come From</h2>
      <p style={{ fontSize: '0.9rem', color: 'var(--md-sys-color-on-surface-variant)', lineHeight: '1.4', marginBottom: '20px' }}>
        {isDemoMode
          ? 'Demo mode is active. The source statistics below are illustrative and must not be used for betting.'
          : 'No live prediction sources are connected. Source accuracy will appear only after auditable ingestion and result tracking are implemented.'}
      </p>

      <div className="sources-list">
        {sources.map((source) => (
          <div key={source.name} className="source-card">
            <div className="source-card-header">
              <span className="source-name">{source.name}</span>
              <span className="tagline-badge" style={{ 
                backgroundColor: source.accuracy30D >= 92 ? 'var(--md-sys-color-primary-container)' : 'var(--md-sys-color-surface-variant)',
                color: source.accuracy30D >= 92 ? 'var(--md-sys-color-on-primary-container)' : 'var(--md-sys-color-on-surface-variant)'
              }}>
                Active
              </span>
            </div>

            <div className="source-stats-row">
              <div className="source-stat">
                <span className="source-stat-val" style={{ color: source.accuracy7D >= 93 ? 'var(--color-accuracy-high)' : 'var(--color-accuracy-mid)' }}>
                  {source.accuracy7D.toFixed(1)}%
                </span>
                <span className="source-stat-lbl">7D Accuracy</span>
              </div>
              <div className="source-stat">
                <span className="source-stat-val" style={{ color: source.accuracy30D >= 92 ? 'var(--color-accuracy-high)' : 'var(--color-accuracy-mid)' }}>
                  {source.accuracy30D.toFixed(1)}%
                </span>
                <span className="source-stat-lbl">30D Accuracy</span>
              </div>
              <div className="source-stat">
                <span className="source-stat-val" style={{ color: 'var(--md-sys-color-on-surface)' }}>
                  {source.totalPicks}
                </span>
                <span className="source-stat-lbl">Picks Audited</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="why-card" style={{ marginTop: '24px', backgroundColor: 'var(--md-sys-color-surface-container)' }}>
        <h3 className="why-title" style={{ color: 'var(--md-sys-color-on-surface)' }}>Ingestion Parameters</h3>
        <p style={{ fontSize: '0.85rem', lineHeight: '1.5', color: 'var(--md-sys-color-on-surface-variant)' }}>
          Proposed markets for the future verified pipeline:
        </p>
        <ul className="why-list" style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--md-sys-color-on-surface-variant)' }}>
          <li><strong>Over 1.5 Goals:</strong> Matches with high xG differentials.</li>
          <li><strong>Double Chance (1X/X2):</strong> Dominant home or away favorites playing defensively.</li>
          <li><strong>Both Teams to Score (BTTS):</strong> Fixtures featuring aggressive offenses and vulnerable defenses.</li>
        </ul>
      </div>
    </div>
  );
};
