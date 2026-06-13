import React, { useState } from 'react';
import { mockLedger } from '../../services/mockData';
import type { LedgerEntry } from '../../services/mockData';
import { useAppState } from '../../services/stateStore';

export const LedgerTable: React.FC = () => {
  const { setActiveLossExplanation } = useAppState();
  const [searchTerm, setSearchTerm] = useState('');

  // Filter items based on search query
  const filteredLedger = mockLedger.filter((entry) => {
    const query = searchTerm.toLowerCase();
    return (
      entry.match.toLowerCase().includes(query) ||
      entry.league.toLowerCase().includes(query) ||
      entry.market.toLowerCase().includes(query)
    );
  });

  const handleResultClick = (entry: LedgerEntry) => {
    if (entry.result === 'Lost' && entry.lossReason) {
      setActiveLossExplanation(entry);
    }
  };

  return (
    <div className="ledger-table-section">
      <h3 className="section-title">Audit Ledger Logs</h3>
      
      {/* Search Input */}
      <div className="ledger-search-box">
        <input
          type="text"
          placeholder="Search by team, league, or market..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button 
            className="filter-chip"
            onClick={() => setSearchTerm('')}
            style={{ height: '44px', border: '1px solid var(--md-sys-color-outline)' }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Ledger Table */}
      <div className="ledger-table-container">
        {filteredLedger.length > 0 ? (
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Match</th>
                <th>Market</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {filteredLedger.map((entry) => (
                <tr key={entry.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{entry.date.slice(5)}</td>
                  <td>
                    <div style={{ fontWeight: '600' }}>{entry.match}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--md-sys-color-on-surface-variant)' }}>
                      {entry.league}
                    </div>
                  </td>
                  <td>{entry.prediction}</td>
                  <td>
                    <span
                      className={`result-badge ${entry.result.toLowerCase()}`}
                      onClick={() => handleResultClick(entry)}
                      title={entry.result === 'Lost' ? 'Click to inspect loss details' : undefined}
                    >
                      {entry.result === 'Won' ? 'WON ✅' : 'LOST ❌'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <p>No matching predictions found in ledger logs.</p>
          </div>
        )}
      </div>
    </div>
  );
};
