import React from 'react';
import { ledgerStats, isDemoMode } from '../../services/predictionData';

export const LedgerSummary: React.FC = () => {
  const stats = ledgerStats;

  return (
    <div className="ledger-summary">
      {!isDemoMode && <p>No verified prediction outcomes have been recorded yet.</p>}
      {/* Yesterday */}
      <div className="summary-card">
        <span className="summary-period">Yesterday</span>
        <span className="summary-value">{stats.yesterday.pct.toFixed(1)}%</span>
        <span className="summary-ratio">
          {stats.yesterday.won}/{stats.yesterday.total} Won
        </span>
      </div>

      {/* Last 7 Days */}
      <div className="summary-card">
        <span className="summary-period">7 Days</span>
        <span className="summary-value mid">{stats.last7Days.pct.toFixed(1)}%</span>
        <span className="summary-ratio">
          {stats.last7Days.won}/{stats.last7Days.total} Won
        </span>
      </div>

      {/* Last 30 Days */}
      <div className="summary-card">
        <span className="summary-period">30 Days</span>
        <span className="summary-value">{stats.last30Days.pct.toFixed(1)}%</span>
        <span className="summary-ratio">
          {stats.last30Days.won}/{stats.last30Days.total} Won
        </span>
      </div>
    </div>
  );
};
