import React from 'react';
import { useAppState } from '../../services/stateStore';

export const LossExplainerDialog: React.FC = () => {
  const { activeLossExplanation, setActiveLossExplanation } = useAppState();

  if (!activeLossExplanation) return null;

  const entry = activeLossExplanation;
  const reason = entry.lossReason;

  if (!reason) return null;

  return (
    <div className="modal-overlay" onClick={() => setActiveLossExplanation(null)}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ borderTop: '4px solid var(--md-sys-color-error)' }}>
        <div className="modal-drag-handle" />
        
        <div className="modal-header">
          <div className="modal-title-area">
            <span className="modal-league" style={{ color: 'var(--md-sys-color-error)' }}>Loss Incident Explainer</span>
            <h2 className="modal-title">{entry.match}</h2>
          </div>
          <button 
            className="modal-close" 
            onClick={() => setActiveLossExplanation(null)}
            aria-label="Close explainer"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="dialog-content">
          {/* Section 1: What Happened */}
          <div className="loss-reason-card">
            <div className="card-h">What Happened?</div>
            <p style={{ fontSize: '0.92rem', lineHeight: '1.5' }}>{reason.whatHappened}</p>
          </div>

          {/* Section 2: Model Reflection */}
          <div className="loss-reflection-card">
            <div className="card-h" style={{ color: 'var(--md-sys-color-on-surface)' }}>Model Reflection</div>
            <p style={{ fontSize: '0.9rem', lineHeight: '1.5', color: 'var(--md-sys-color-on-surface-variant)' }}>
              {reason.modelReflection}
            </p>
          </div>

          {/* Section 3: Actionable Learning */}
          <div className="loss-reflection-card" style={{ backgroundColor: 'var(--md-sys-color-surface-container-low)' }}>
            <div className="card-h" style={{ color: 'var(--md-sys-color-primary)' }}>What did we learn?</div>
            <p style={{ fontSize: '0.9rem', lineHeight: '1.5', color: 'var(--md-sys-color-on-surface-variant)' }}>
              {reason.whatLearned}
            </p>
          </div>
        </div>

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            className="copy-btn" 
            onClick={() => setActiveLossExplanation(null)}
            style={{ backgroundColor: 'var(--md-sys-color-outline)' }}
          >
            Close Explainer
          </button>
        </div>
      </div>
    </div>
  );
};
