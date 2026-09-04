import {
  mockLedger,
  mockLedgerStats,
  mockPredictions,
  mockSources,
  type LedgerEntry,
  type MatchPrediction,
  type SourceAccuracy,
} from './mockData';

/**
 * Demo records are intentionally opt-in. They are design fixtures, not verified
 * betting predictions, and must never be shown as live guidance by default.
 */
export const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_DATA === 'true';

export const predictions: MatchPrediction[] = isDemoMode ? mockPredictions : [];
export const ledger: LedgerEntry[] = isDemoMode ? mockLedger : [];
export const sources: SourceAccuracy[] = isDemoMode ? mockSources : [];

export const ledgerStats = isDemoMode
  ? mockLedgerStats
  : {
      yesterday: { won: 0, total: 0, pct: 0 },
      last7Days: { won: 0, total: 0, pct: 0 },
      last30Days: { won: 0, total: 0, pct: 0 },
    };

interface PipelineRecord {
  prediction_id: string;
  competition: string;
  home_team: string;
  away_team: string;
  kickoff_utc: string;
  market: 'O1.5' | '1X' | 'X2' | 'BTTS_YES';
  consensus_probability: number;
  source_count: number;
  sources: Array<{
    source: string;
    probability: number;
    decimal_odds?: number | null;
  }>;
  result?: 'Won' | 'Lost' | 'Void' | null;
}

export interface MonitoredFixture {
  fixture_id: string;
  competition: string;
  home_team: string;
  away_team: string;
  kickoff_utc: string;
  status: string;
}

export interface ShadowPrediction {
  home_team: string;
  away_team: string;
  kickoff_utc: string;
  market: string;
  probability: number;
}

const marketNames: Record<PipelineRecord['market'], string> = {
  'O1.5': 'Over 1.5 Goals',
  '1X': 'Home or Draw',
  'X2': 'Away or Draw',
  BTTS_YES: 'Both Teams to Score',
};

/** Loads only records emitted by the verified backend pipeline. */
export async function loadVerifiedPredictions(): Promise<MatchPrediction[]> {
  if (isDemoMode) return mockPredictions;
  const response = await fetch('/predictions.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Prediction feed returned ${response.status}`);
  const payload = await response.json() as { provenance?: string; predictions?: PipelineRecord[] };
  if (payload.provenance !== 'verified-pipeline' || !Array.isArray(payload.predictions)) return [];

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return payload.predictions.flatMap((record): MatchPrediction[] => {
    const kickoff = new Date(record.kickoff_utc);
    const day = new Date(kickoff.getFullYear(), kickoff.getMonth(), kickoff.getDate());
    const dayOffset = Math.round((day.getTime() - startOfToday.getTime()) / 86_400_000);
    if (record.result || kickoff <= now || dayOffset < 0 || dayOffset > 2) return [];
    const dateCategory = dayOffset === 0 ? 'today' : dayOffset === 1 ? 'tomorrow' : 'dayAfter';
    const agreeingSources = record.sources.map((source) => ({
      name: source.source,
      agree: true,
      confidence: Math.round(source.probability * 100),
    }));
    const odds = record.sources.map((source) => source.decimal_odds).filter((v): v is number => typeof v === 'number');
    const minOdds = odds.length ? Math.min(...odds).toFixed(2) : 'N/A';
    const time = kickoff.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const kickoffTime = dateCategory === 'today'
      ? `Today, ${time}`
      : dateCategory === 'tomorrow'
        ? `Tomorrow, ${time}`
        : `${kickoff.toLocaleDateString('en-US', { weekday: 'short' })}, ${time}`;
    return [{
      id: record.prediction_id,
      league: record.competition,
      homeTeam: record.home_team,
      awayTeam: record.away_team,
      kickoffTime,
      isLive: false,
      market: marketNames[record.market],
      marketCode: record.market,
      confidence: Math.round(record.consensus_probability * 100),
      suggestedOdds: `${minOdds} - ${minOdds}`,
      consensusRatio: `${record.source_count}/${record.source_count}`,
      consensusCount: record.source_count,
      sources: agreeingSources,
      historicalNotes: ['Published before kickoff by the verified consensus pipeline.'],
      dateCategory,
      riskLevel: record.consensus_probability >= 0.92 ? 'Safe' : 'Value',
    }];
  });
}

export async function loadMonitoredFixtures(): Promise<MonitoredFixture[]> {
  const response = await fetch('/fixtures.json', { cache: 'no-store' });
  if (!response.ok) return [];
  const payload = await response.json() as { provider?: string; fixtures?: MonitoredFixture[] };
  if (payload.provider !== 'football-data.org' || !Array.isArray(payload.fixtures)) return [];
  const now = Date.now();
  const horizon = now + 3 * 86_400_000;
  return payload.fixtures.filter((fixture) => {
    const kickoff = new Date(fixture.kickoff_utc).getTime();
    return kickoff >= now && kickoff <= horizon;
  });
}

export async function loadShadowPredictions(): Promise<ShadowPrediction[]> {
  const response = await fetch('/model-shadow.json', { cache: 'no-store' });
  if (!response.ok) return [];
  const payload = await response.json() as { model?: string; predictions?: ShadowPrediction[] };
  if (payload.model !== 'poisson-baseline-v1' || !Array.isArray(payload.predictions)) return [];
  return payload.predictions
    .filter((prediction) => prediction.probability >= 0.80 && new Date(prediction.kickoff_utc) > new Date())
    .sort((a, b) => b.probability - a.probability);
}
