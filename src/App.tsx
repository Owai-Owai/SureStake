import React, { useEffect, useState } from 'react';
import { StateProvider, useAppState } from './services/stateStore';
import { Header } from './components/Navigation/Header';
import { NavigationBar } from './components/Navigation/NavigationBar';
import { LeagueFilters } from './components/Locks/LeagueFilters';
import { LockCard } from './components/Locks/LockCard';
import { DetailSheet } from './components/Locks/DetailSheet';
import { LedgerSummary } from './components/Ledger/LedgerSummary';
import { LedgerTable } from './components/Ledger/LedgerTable';
import { LossExplainerDialog } from './components/Ledger/LossExplainerDialog';
import { SourcesView } from './components/Sources/SourcesView';
import { MeView } from './components/Me/MeView';
import {
  isDemoMode,
  loadMonitoredFixtures,
  loadShadowPredictions,
  loadVerifiedPredictions,
  predictions,
  type MonitoredFixture,
  type ShadowPrediction,
} from './services/predictionData';
import { getCalendarLabels } from './services/utils';

const AppContent: React.FC = () => {
  const { activeTab, activeDetailMatch, activeLossExplanation, toast } = useAppState();
  
  // States for Locks tab
  const [locksSubTab, setLocksSubTab] = useState<'today' | 'tomorrow' | 'dayAfter'>('today');
  const [selectedLeague, setSelectedLeague] = useState('All Leagues');
  const [selectedRiskProfile, setSelectedRiskProfile] = useState<'all' | 'safe' | 'value'>('all');
  const [availablePredictions, setAvailablePredictions] = useState(predictions);
  const [monitoredFixtures, setMonitoredFixtures] = useState<MonitoredFixture[]>([]);
  const [shadowPredictions, setShadowPredictions] = useState<ShadowPrediction[]>([]);

  useEffect(() => {
    loadVerifiedPredictions().then(setAvailablePredictions).catch(() => setAvailablePredictions([]));
    loadMonitoredFixtures().then(setMonitoredFixtures).catch(() => setMonitoredFixtures([]));
    loadShadowPredictions().then(setShadowPredictions).catch(() => setShadowPredictions([]));
  }, []);

  const calendarLabels = getCalendarLabels();

  // Filter predictions based on subtab (Today/Tomorrow/Day After), selected League, and selected Risk Profile
  const filteredPredictions = availablePredictions.filter((match) => {
    const matchesTab = match.dateCategory === locksSubTab;
    const matchesLeague = 
      selectedLeague === 'All Leagues' || 
      match.league.includes(selectedLeague) ||
      (selectedLeague === 'MLS' && match.league.includes('Major League Soccer'));
    const matchesRisk = 
      selectedRiskProfile === 'all' ||
      (selectedRiskProfile === 'safe' && match.riskLevel === 'Safe') ||
      (selectedRiskProfile === 'value' && match.riskLevel === 'Value');
    return matchesTab && matchesLeague && matchesRisk;
  });

  return (
    <div className="app-container">
      {/* Sticky Top Header */}
      <Header />

      {/* Main Scrollable View */}
      <main className="main-content">
        
        {/* TAB 1: LOCKS (DASHBOARD) */}
        {activeTab === 'locks' && (
          <div className="locks-tab-view fade-in">
            {!isDemoMode && availablePredictions.length === 0 && (
              <div className="why-card" role="status" style={{ marginBottom: '16px' }}>
                <strong>Verified predictions are temporarily unavailable.</strong>
                <p style={{ marginTop: '6px' }}>
                  {monitoredFixtures.length} real upcoming fixtures are being monitored, but none
                  has passed the source-consensus and internal-model checks.
                </p>
              </div>
            )}
            {/* Custom M3 Segmented Control for Today vs Tomorrow vs Day After */}
            <div style={{
              display: 'flex',
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderRadius: 'var(--md-shape-corner-medium)',
              padding: '4px',
              marginBottom: '16px',
              border: '1px solid var(--md-sys-color-outline-variant)'
            }}>
              <button
                onClick={() => setLocksSubTab('today')}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: 'none',
                  background: locksSubTab === 'today' ? 'var(--md-sys-color-primary-container)' : 'none',
                  color: locksSubTab === 'today' ? 'var(--md-sys-color-on-primary-container)' : 'var(--md-sys-color-on-surface-variant)',
                  fontWeight: 'bold',
                  borderRadius: 'var(--md-shape-corner-small)',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  transition: 'background-color 0.2s ease'
                }}
              >
                {calendarLabels.today}
              </button>
              <button
                onClick={() => setLocksSubTab('tomorrow')}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: 'none',
                  background: locksSubTab === 'tomorrow' ? 'var(--md-sys-color-primary-container)' : 'none',
                  color: locksSubTab === 'tomorrow' ? 'var(--md-sys-color-on-primary-container)' : 'var(--md-sys-color-on-surface-variant)',
                  fontWeight: 'bold',
                  borderRadius: 'var(--md-shape-corner-small)',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  transition: 'background-color 0.2s ease'
                }}
              >
                {calendarLabels.tomorrow}
              </button>
              <button
                onClick={() => setLocksSubTab('dayAfter')}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: 'none',
                  background: locksSubTab === 'dayAfter' ? 'var(--md-sys-color-primary-container)' : 'none',
                  color: locksSubTab === 'dayAfter' ? 'var(--md-sys-color-on-primary-container)' : 'var(--md-sys-color-on-surface-variant)',
                  fontWeight: 'bold',
                  borderRadius: 'var(--md-shape-corner-small)',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  transition: 'background-color 0.2s ease'
                }}
              >
                {calendarLabels.dayAfter}
              </button>
            </div>

            {/* M3 Segmented Control/Chips for Risk Profile */}
            <div className="risk-filters-container">
              <button
                className={`risk-filter-chip ${selectedRiskProfile === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedRiskProfile('all')}
              >
                All Picks
              </button>
              <button
                className={`risk-filter-chip ${selectedRiskProfile === 'safe' ? 'active' : ''}`}
                onClick={() => setSelectedRiskProfile('safe')}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#00c853' }} />
                Safe Locks (92%+)
              </button>
              <button
                className={`risk-filter-chip ${selectedRiskProfile === 'value' ? 'active' : ''}`}
                onClick={() => setSelectedRiskProfile('value')}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ff9100' }} />
                Value Risk Picks (80-91%)
              </button>
            </div>

            {/* League filter chips */}
            <LeagueFilters
              selectedLeague={selectedLeague}
              onSelectLeague={setSelectedLeague}
            />

            {/* Matches list */}
            <div className="locks-list">
              {filteredPredictions.length > 0 ? (
                filteredPredictions.map((match) => (
                  <LockCard key={match.id} match={match} />
                ))
              ) : (
                <div className="empty-state">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <h3>{isDemoMode ? 'No demo picks found' : 'No verified predictions available'}</h3>
                  <p style={{ marginTop: '8px', fontSize: '0.875rem' }}>
                    {isDemoMode
                      ? `There are no demo matches matching the "${selectedLeague}" filter in this section.`
                      : 'No prediction has passed a real, auditable verification pipeline. Please check back later.'}
                  </p>
                </div>
              )}
            </div>
            {!isDemoMode && filteredPredictions.length === 0 && monitoredFixtures.length > 0 && (
              <section style={{ marginTop: '20px' }}>
                <h3 className="section-title">Internal model — shadow evaluation only</h3>
                <p style={{ marginBottom: '12px', color: 'var(--md-sys-color-on-surface-variant)' }}>
                  These probabilities are unpublished model observations, not verified betting picks.
                </p>
                <div className="locks-list">
                  {shadowPredictions.slice(0, 8).map((prediction) => (
                    <div className="lock-card" key={`${prediction.home_team}-${prediction.away_team}-${prediction.market}`}>
                      <div className="lock-card-header">
                        <span className="kickoff-time">{new Date(prediction.kickoff_utc).toLocaleString()}</span>
                        <span className="tagline-badge">Shadow</span>
                      </div>
                      <div className="lock-card-body">
                        <div className="match-details">
                          <div className="teams-name">{prediction.home_team} vs {prediction.away_team}</div>
                          <span className="market-badge">{prediction.market}</span>
                        </div>
                        <div className="confidence-wing">
                          <span className="confidence-pct mid">{Math.round(prediction.probability * 100)}%</span>
                          <span className="confidence-label">Model only</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {!isDemoMode && filteredPredictions.length === 0 && monitoredFixtures.length > 0 && (
              <section style={{ marginTop: '20px' }}>
                <h3 className="section-title">Monitored fixtures — not betting picks</h3>
                <div className="locks-list">
                  {monitoredFixtures.slice(0, 12).map((fixture) => (
                    <div className="lock-card" key={fixture.fixture_id}>
                      <div className="lock-card-header">
                        <span className="kickoff-time">{new Date(fixture.kickoff_utc).toLocaleString()}</span>
                      </div>
                      <div className="lock-card-body">
                        <div className="match-details">
                          <div className="teams-name">{fixture.home_team} vs {fixture.away_team}</div>
                          <div className="league-name">{fixture.competition}</div>
                        </div>
                        <span className="tagline-badge">Awaiting analysis</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 2: LEDGER (PUBLIC win/loss history) */}
        {activeTab === 'ledger' && (
          <div className="ledger-tab-view fade-in">
            <h2 className="modal-title" style={{ marginBottom: '4px' }}>Public Trust Ledger</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--md-sys-color-on-surface-variant)', lineHeight: '1.4', marginBottom: '20px' }}>
              Unlike tipsters who delete losses, our record is permanent, immutable, and fully auditable. Click any lost pick to inspect the incident report.
            </p>
            <LedgerSummary />
            <LedgerTable />
          </div>
        )}

        {/* TAB 3: SOURCES (transparency) */}
        {activeTab === 'sources' && (
          <div className="sources-tab-view">
            <SourcesView />
          </div>
        )}

        {/* TAB 4: ME (settings & disclaimer) */}
        {activeTab === 'me' && (
          <div className="me-tab-view">
            <MeView />
          </div>
        )}

      </main>

      {/* Sticky Bottom Tab Bar */}
      <NavigationBar />

      {/* Detail Bottom-Sheet Modal */}
      {activeDetailMatch && <DetailSheet />}

      {/* Loss Explainer Modal */}
      {activeLossExplanation && <LossExplainerDialog />}

      {/* Dynamic Toast popup */}
      {toast && (
        <div className="toast-container">
          {toast}
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StateProvider>
      <AppContent />
    </StateProvider>
  );
};

export default App;
