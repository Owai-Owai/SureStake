import React, { useState } from 'react';
import { useAppState } from '../../services/stateStore';
import { Speedometer } from '../Common/Speedometer';
import { copyPredictionText, getBookmakerLink } from '../../services/utils';

export const DetailSheet: React.FC = () => {
  const { activeDetailMatch, setActiveDetailMatch, showToast } = useAppState();
  const [copied, setCopied] = useState(false);

  if (!activeDetailMatch) return null;

  const match = activeDetailMatch;

  const handleCopy = async () => {
    const success = await copyPredictionText(match);
    if (success) {
      setCopied(true);
      showToast('Copied! Now paste into Sportybet / Bet9ja / MSport.');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('Failed to copy prediction.');
    }
  };

  const handleOpenBookmaker = (bookmaker: string) => {
    const url = getBookmakerLink(bookmaker);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="modal-overlay" onClick={() => setActiveDetailMatch(null)}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-drag-handle" />
        
        <div className="modal-header">
          <div className="modal-title-area">
            <span className="modal-league">{match.league}</span>
            <h2 className="modal-title">{match.homeTeam} vs {match.awayTeam}</h2>
          </div>
          <button 
            className="modal-close" 
            onClick={() => setActiveDetailMatch(null)}
            aria-label="Close details"
          >
            {/* Close X Icon */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Speedometer Widget */}
        <Speedometer value={match.confidence} />

        {/* Safe Lock Shield or Value Justification Card */}
        {match.riskLevel === 'Safe' ? (
          <div className="safe-shield-badge">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>Safe Lock Shield Enabled: Verified &ge;92% Consensus Confidence</span>
          </div>
        ) : (
          <div className="value-analysis-card">
            <div className="value-analysis-header">
              <div className="value-analysis-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
                <span>Value Justification & Risk Mitigator</span>
              </div>
              {match.valueEdge && <span className="value-edge-badge">{match.valueEdge}</span>}
            </div>
            <div className="value-analysis-body">
              {match.riskAnalysis && (
                <div className="value-analysis-section">
                  <div className="value-analysis-section-title">Mathematical Justification</div>
                  <div>{match.riskAnalysis}</div>
                </div>
              )}
              {match.riskMitigation && (
                <div className="value-analysis-section">
                  <div className="value-analysis-section-title">Risk Mitigation Factor</div>
                  <div style={{ color: '#ff9100', fontWeight: '600' }}>✓ {match.riskMitigation}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* The Why AI Bullet Points */}
        <div className="why-card">
          <div className="why-title">
            {/* Brain/Reasoning Icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
              <path d="M12 16v-4"></path>
              <path d="M12 8h.01"></path>
            </svg>
            <span>Model Analysis</span>
          </div>
          <ul className="why-list">
            {match.historicalNotes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </ul>
        </div>

        {/* Source Consensus Breakdown Grid */}
        <div className="consensus-breakdown">
          <h3 className="section-title">Source Breakdown ({match.consensusRatio} agree)</h3>
          <div className="sources-grid">
            {match.sources.map((src, i) => (
              <div key={i} className="source-detail-card">
                <span className="source-detail-name">{src.name.split(' ')[0]}</span>
                <span className="source-detail-pct" style={{ color: src.agree ? 'var(--color-accuracy-high)' : 'var(--md-sys-color-on-surface-variant)' }}>
                  {src.confidence}%
                </span>
                <span className={`source-detail-status ${src.agree ? 'agree' : 'disagree'}`}>
                  {src.agree ? '✅ Agree' : '❌ Reject'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clipboard Copy & Bookmaker Launch Buttons */}
        <div className="detail-actions">
          <button 
            className={`copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
            style={{ width: '100%', justifyContent: 'center', height: '48px' }}
          >
            {copied ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Prediction Copied!</span>
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                <span>Copy Betting Slip Text</span>
              </>
            )}
          </button>
          
          <div className="link-buttons">
            <button className="link-btn" onClick={() => handleOpenBookmaker('sportybet')}>
              <span>SportyBet</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </button>
            <button className="link-btn" onClick={() => handleOpenBookmaker('bet9ja')}>
              <span>Bet9ja</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </button>
            <button className="link-btn" onClick={() => handleOpenBookmaker('msport')}>
              <span>MSport</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
