import React, { useState } from 'react';
import type { MatchPrediction } from '../../services/mockData';
import { useAppState } from '../../services/stateStore';
import { copyPredictionText, formatKickoffTime } from '../../services/utils';

interface LockCardProps {
  match: MatchPrediction;
}

export const LockCard: React.FC<LockCardProps> = ({ match }) => {
  const { showToast, setActiveDetailMatch } = useAppState();
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening the detail modal
    const success = await copyPredictionText(match);
    if (success) {
      setCopied(true);
      showToast('Copied! Now paste into Sportybet / Bet9ja / MSport.');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('Failed to copy. Please copy manually.');
    }
  };

  // Determine styling for confidence percentage
  const confidenceClass = 
    match.confidence >= 95 
      ? 'high' 
      : match.confidence >= 90 
        ? 'mid' 
        : 'low';

  // Extract reference minimum odds
  const minOdds = match.suggestedOdds.split(' - ')[0];

  return (
    <div className="lock-card" onClick={() => setActiveDetailMatch(match)}>
      <div className="lock-card-header">
        <span className={`kickoff-time ${match.isLive ? 'live' : ''}`}>
          {match.isLive ? 'LIVE' : formatKickoffTime(match.kickoffTime, match.dateCategory)}
        </span>
        
        {/* Consensus Dots (5 sources representation) */}
        <div className="consensus-dots" title={`${match.consensusRatio} sources agree`}>
          {match.sources.map((src, i) => (
            <div
              key={i}
              className={`dot ${src.agree ? 'active' : ''}`}
              title={`${src.name}: ${src.agree ? 'Agrees (' + src.confidence + '%)' : 'Disagrees'}`}
            />
          ))}
        </div>
      </div>

      <div className="lock-card-body">
        <div className="match-details">
          <div className="teams-name">{match.homeTeam} vs {match.awayTeam}</div>
          <div className="market-row">
            <span className="market-badge">{match.marketCode}</span>
            <span className="odds-badge">Odds: {minOdds}</span>
            <span 
              className="market-badge" 
              style={{ 
                backgroundColor: match.riskLevel === 'Safe' ? 'rgba(0, 230, 118, 0.12)' : 'rgba(255, 145, 0, 0.12)',
                color: match.riskLevel === 'Safe' ? '#00c853' : '#ff9100',
                border: 'none',
                fontSize: '0.68rem',
                fontWeight: '600'
              }}
            >
              {match.riskLevel === 'Safe' ? 'Safe Lock' : 'Value Pick'}
            </span>
          </div>
        </div>

        <div className="confidence-wing">
          <span className={`confidence-pct ${confidenceClass}`}>{match.confidence}%</span>
          <span className="confidence-label">Confidence</span>
        </div>
      </div>

      <div className="lock-card-footer">
        <span className="league-name">{match.league}</span>
        <button
          className={`copy-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          aria-label={`Copy prediction for ${match.homeTeam} vs ${match.awayTeam}`}
        >
          {copied ? (
            <>
              {/* Checkmark icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Copied</span>
            </>
          ) : (
            <>
              {/* Copy icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
