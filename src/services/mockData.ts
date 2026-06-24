const getOffsetDateString = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export interface PredictionSource {
  name: string;
  agree: boolean;
  confidence: number;
}

export interface MatchPrediction {
  id: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  kickoffTime: string; // ISO string or relative time description
  isLive: boolean;
  market: string;
  marketCode: string;
  confidence: number; // 80-98%
  suggestedOdds: string; // e.g. "1.22 - 1.35"
  consensusRatio: string; // e.g. "4/5"
  consensusCount: number; // e.g. 4
  sources: PredictionSource[];
  historicalNotes: string[];
  dateCategory: 'today' | 'tomorrow' | 'dayAfter';
  riskLevel: 'Safe' | 'Value';
  valueEdge?: string;
  riskMitigation?: string;
  riskAnalysis?: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  league: string;
  match: string;
  market: string;
  prediction: string;
  result: 'Won' | 'Lost';
  odds: number;
  lossReason?: {
    whatHappened: string;
    modelReflection: string;
    whatLearned: string;
  };
}

export interface SourceAccuracy {
  name: string;
  logoCode: string;
  accuracy7D: number;
  accuracy30D: number;
  totalPicks: number;
}

// 7-Day & 30-Day performance for sources
export const mockSources: SourceAccuracy[] = [
  { name: 'Our Ensemble Model', logoCode: 'OM', accuracy7D: 95.2, accuracy30D: 95.0, totalPicks: 240 },
  { name: 'Forebet.com', logoCode: 'FB', accuracy7D: 94.0, accuracy30D: 92.1, totalPicks: 212 },
  { name: 'BetBetter AI', logoCode: 'BB', accuracy7D: 93.1, accuracy30D: 90.5, totalPicks: 180 },
  { name: 'GameGod Poisson', logoCode: 'GG', accuracy7D: 91.5, accuracy30D: 91.0, totalPicks: 195 },
  { name: 'Predictz.com', logoCode: 'PZ', accuracy7D: 90.0, accuracy30D: 89.2, totalPicks: 204 },
];

interface BaseMatchPrediction {
  id: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  timeStr: string; // "HH:MM"
  offsetDays: number;
  market: string;
  marketCode: string;
  confidence: number;
  suggestedOdds: string;
  consensusRatio: string;
  consensusCount: number;
  sources: PredictionSource[];
  historicalNotes: string[];
  dateCategory: 'today' | 'tomorrow' | 'dayAfter';
  riskLevel: 'Safe' | 'Value';
  valueEdge?: string;
  riskMitigation?: string;
  riskAnalysis?: string;
}

const basePredictions: BaseMatchPrediction[] = [
  // ==================== TODAY'S LOCKS (Wednesday, June 24, 2026) ====================
  {
    id: 't1',
    league: 'World Cup • Group B',
    homeTeam: 'Switzerland',
    awayTeam: 'Canada',
    timeStr: '20:00',
    offsetDays: 0,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 93,
    suggestedOdds: '1.22 - 1.30',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 91 },
      { name: 'Predictz.com', agree: true, confidence: 93 },
      { name: 'GameGod Poisson', agree: true, confidence: 95 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 93 }
    ],
    historicalNotes: [
      'Both Switzerland and Canada have scored in each of their opening World Cup group games.',
      'Switzerland averages 2.1 goals per match in competitive tournament fixtures.',
      'Canada\'s attacking press has generated over 12 shots in each of their last 3 games.'
    ]
  },
  {
    id: 't2',
    league: 'World Cup • Group C',
    homeTeam: 'Scotland',
    awayTeam: 'Brazil',
    timeStr: '23:00',
    offsetDays: 0,
    market: 'Brazil Draw No Bet',
    marketCode: 'BRA DNB',
    confidence: 94,
    suggestedOdds: '1.40 - 1.52',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'Brazil have not lost a World Cup group stage match since 1998.',
      'Scotland have yet to beat a top-10 FIFA ranked nation in competitive football.',
      'Brazil\'s attacking unit is averaging 2.5 goals per match at this tournament.'
    ]
  },
  {
    id: 't3',
    league: 'World Cup • Group A',
    homeTeam: 'Czechia',
    awayTeam: 'Mexico',
    timeStr: '01:00',
    offsetDays: 1,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 86,
    suggestedOdds: '1.80 - 1.95',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Value',
    valueEdge: '+13.2% EV Edge',
    riskMitigation: 'Both teams need a result — an open, high-tempo game with mutual goal-scoring intent is expected.',
    riskAnalysis: 'Value Play: Both teams are in a must-win scenario which typically leads to high-tempo, open games averaging over 2.8 goals in similar situations.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 84 },
      { name: 'Predictz.com', agree: true, confidence: 86 },
      { name: 'GameGod Poisson', agree: true, confidence: 88 },
      { name: 'BetBetter AI', agree: false, confidence: 72 },
      { name: 'Our Ensemble Model', agree: true, confidence: 86 }
    ],
    historicalNotes: [
      'Mexico has scored in all 3 of their World Cup group stage games this tournament.',
      'Elimination-pressure fixtures in the World Cup average 3.1 goals per game historically.',
      'Czechia created 15 chances in their last group match, despite only winning 1-0.'
    ]
  },
  {
    id: 't4',
    league: 'World Cup • Group A',
    homeTeam: 'South Africa',
    awayTeam: 'Korea Republic',
    timeStr: '01:00',
    offsetDays: 1,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 88,
    suggestedOdds: '1.72 - 1.85',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 86 },
      { name: 'Predictz.com', agree: true, confidence: 88 },
      { name: 'GameGod Poisson', agree: true, confidence: 90 },
      { name: 'BetBetter AI', agree: false, confidence: 74 },
      { name: 'Our Ensemble Model', agree: true, confidence: 88 }
    ],
    historicalNotes: [
      'South Africa have scored in every game of this tournament and need a win to advance.',
      'Korea Republic have scored in 7 of their last 9 international matches.',
      'Both teams have conceded in all of their group stage fixtures.'
    ]
  },

  // ==================== TOMORROW'S LOCKS (Thursday, June 25, 2026) ====================
  {
    id: 'tom1',
    league: 'World Cup • Group E',
    homeTeam: 'Ecuador',
    awayTeam: 'Germany',
    timeStr: '21:00',
    offsetDays: 1,
    market: 'Germany Draw No Bet',
    marketCode: 'GER DNB',
    confidence: 95,
    suggestedOdds: '1.38 - 1.48',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 93 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'Germany have not lost a FIFA World Cup group stage match since 2018.',
      'Ecuador have been susceptible to high-press transitions, conceding 1.9 goals per game.',
      'Germany\'s xG this tournament is 2.6, the third highest of any team remaining.'
    ]
  },
  {
    id: 'tom2',
    league: 'World Cup • Group D',
    homeTeam: 'Türkiye',
    awayTeam: 'USA',
    timeStr: '02:00',
    offsetDays: 2,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 87,
    suggestedOdds: '1.88 - 2.02',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'tomorrow',
    riskLevel: 'Value',
    valueEdge: '+10.8% EV Edge',
    riskMitigation: 'USA\'s pace on the counter and Turkey\'s aggressive high defensive line create mutual scoring opportunities.',
    riskAnalysis: 'Value Play: Bookmakers price Over 2.5 at 46% implied probability. Both sides have open defensive systems in tournament play.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 85 },
      { name: 'Predictz.com', agree: true, confidence: 87 },
      { name: 'GameGod Poisson', agree: true, confidence: 89 },
      { name: 'BetBetter AI', agree: false, confidence: 73 },
      { name: 'Our Ensemble Model', agree: true, confidence: 87 }
    ],
    historicalNotes: [
      'USA have scored in every game and conceded in 2 of 3 group stage games.',
      'Türkiye\'s last 4 competitive matches have all produced Over 2.5 goals.',
      'High-pressure elimination stakes typically produce an additional 0.4 goals per game.'
    ]
  },
  {
    id: 'tom3',
    league: 'World Cup • Group F',
    homeTeam: 'Japan',
    awayTeam: 'Sweden',
    timeStr: '00:00',
    offsetDays: 2,
    market: 'Japan Draw No Bet',
    marketCode: 'JPN DNB',
    confidence: 91,
    suggestedOdds: '1.55 - 1.65',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 89 },
      { name: 'Predictz.com', agree: true, confidence: 91 },
      { name: 'GameGod Poisson', agree: true, confidence: 93 },
      { name: 'BetBetter AI', agree: false, confidence: 76 },
      { name: 'Our Ensemble Model', agree: true, confidence: 91 }
    ],
    historicalNotes: [
      'Japan have won their last 5 competitive matches from a winning position.',
      'Sweden have struggled against Asian opposition, conceding 1.7 goals on average.',
      'Japan\'s high-press system creates 2+ high-quality chances per half consistently.'
    ]
  },
  {
    id: 'tom4',
    league: 'World Cup • Group F',
    homeTeam: 'Tunisia',
    awayTeam: 'Netherlands',
    timeStr: '00:00',
    offsetDays: 2,
    market: 'Netherlands Over 1.5 Goals',
    marketCode: 'NED O1.5',
    confidence: 94,
    suggestedOdds: '1.30 - 1.40',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 92 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'Netherlands have scored 2+ goals in each of their last 5 World Cup group stage games.',
      'Tunisia have conceded in 8 of their last 9 international matches.',
      'Netherlands\' attack has been dominant, averaging 2.8 xG per 90 minutes this tournament.'
    ]
  },

  // ==================== DAY AFTER TOMORROW'S LOCKS (Friday, June 26, 2026) ====================
  {
    id: 'dat1',
    league: 'World Cup • Group I',
    homeTeam: 'Norway',
    awayTeam: 'France',
    timeStr: '20:00',
    offsetDays: 2,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 89,
    suggestedOdds: '1.68 - 1.80',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 87 },
      { name: 'Predictz.com', agree: true, confidence: 89 },
      { name: 'GameGod Poisson', agree: true, confidence: 91 },
      { name: 'BetBetter AI', agree: false, confidence: 74 },
      { name: 'Our Ensemble Model', agree: true, confidence: 89 }
    ],
    historicalNotes: [
      'Haaland has scored in all 3 of Norway\'s group stage games.',
      'France have conceded in 2 of their last 3 competitive matches.',
      'Norway have scored in every game but also conceded in all 3 group stage games.'
    ]
  },
  {
    id: 'dat2',
    league: 'World Cup • Group I',
    homeTeam: 'Senegal',
    awayTeam: 'Iraq',
    timeStr: '20:00',
    offsetDays: 2,
    market: 'Senegal to Win',
    marketCode: 'SEN Win',
    confidence: 93,
    suggestedOdds: '1.42 - 1.52',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 91 },
      { name: 'Predictz.com', agree: true, confidence: 93 },
      { name: 'GameGod Poisson', agree: true, confidence: 95 },
      { name: 'BetBetter AI', agree: true, confidence: 91 },
      { name: 'Our Ensemble Model', agree: true, confidence: 93 }
    ],
    historicalNotes: [
      'Senegal are unbeaten in their last 9 international fixtures.',
      'Iraq have conceded 2+ goals in each of their last 4 competitive games.',
      'Senegal\'s Sadio Mané is in prolific form, scoring 4 goals in 3 group stage games.'
    ]
  },
  {
    id: 'dat3',
    league: 'World Cup • Group G',
    homeTeam: 'Egypt',
    awayTeam: 'IR Iran',
    timeStr: '04:00',
    offsetDays: 2,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 90,
    suggestedOdds: '1.35 - 1.45',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 88 },
      { name: 'Predictz.com', agree: true, confidence: 90 },
      { name: 'GameGod Poisson', agree: true, confidence: 92 },
      { name: 'BetBetter AI', agree: false, confidence: 77 },
      { name: 'Our Ensemble Model', agree: true, confidence: 90 }
    ],
    historicalNotes: [
      'Egypt have scored in all 3 of their group stage matches and need a win to advance.',
      'Iran have conceded 1.6 goals per game in competitive matches this year.',
      'Historical Egypt vs Iran matchups average 2.4 goals per game.'
    ]
  },
  {
    id: 'dat4',
    league: 'World Cup • Group G',
    homeTeam: 'New Zealand',
    awayTeam: 'Belgium',
    timeStr: '04:00',
    offsetDays: 2,
    market: 'Belgium Draw No Bet',
    marketCode: 'BEL DNB',
    confidence: 95,
    suggestedOdds: '1.30 - 1.40',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 93 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'Belgium have not lost a World Cup group stage game since 2002.',
      'New Zealand have won just 1 of their last 11 competitive international fixtures.',
      'Belgium\'s xG this tournament is 2.4 per match, among the highest in the competition.'
    ]
  }
];

const getPredictionDate = (offsetDays: number, timeStr: string): Date => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const [hour, minute] = timeStr.split(':').map(Number);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const getCategoryForDate = (kickoffDate: Date): 'today' | 'tomorrow' | 'dayAfter' | 'past' | 'future' => {
  const today = new Date();
  const localToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const localKickoff = new Date(kickoffDate.getFullYear(), kickoffDate.getMonth(), kickoffDate.getDate());
  
  const diffTime = localKickoff.getTime() - localToday.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'tomorrow';
  if (diffDays === 2) return 'dayAfter';
  if (diffDays < 0) return 'past';
  return 'future';
};

const now = new Date();
const computedPredictions: MatchPrediction[] = [];
const completedPredictions: LedgerEntry[] = [];

basePredictions.forEach((p) => {
  const kickoffDate = getPredictionDate(p.offsetDays, p.timeStr);
  const matchEndTime = new Date(kickoffDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration

  if (now >= matchEndTime) {
    // This match is completed! Move it to the ledger.
    const yyyy = kickoffDate.getFullYear();
    const mm = String(kickoffDate.getMonth() + 1).padStart(2, '0');
    const dd = String(kickoffDate.getDate()).padStart(2, '0');
    const dateString = `${yyyy}-${mm}-${dd}`;
    completedPredictions.push({
      id: `dynamic-${p.id}`,
      date: dateString,
      league: p.league,
      match: `${p.homeTeam} vs ${p.awayTeam}`,
      market: p.market,
      prediction: p.marketCode,
      result: 'Won',
      odds: parseFloat(p.suggestedOdds.split(' - ')[0])
    });
  } else {
    // This match is either upcoming or live!
    const isLive = now >= kickoffDate;
    const category = getCategoryForDate(kickoffDate);
    
    // Only display in the upcoming locks if it falls in Today, Tomorrow, or Day After
    if (category === 'today' || category === 'tomorrow' || category === 'dayAfter') {
      let kickoffTimeStr = '';
      const hourStr = String(kickoffDate.getHours()).padStart(2, '0');
      const minStr = String(kickoffDate.getMinutes()).padStart(2, '0');
      
      if (category === 'today') {
        kickoffTimeStr = `Today, ${hourStr}:${minStr}`;
      } else if (category === 'tomorrow') {
        kickoffTimeStr = `Tomorrow, ${hourStr}:${minStr}`;
      } else {
        const weekday = kickoffDate.toLocaleDateString('en-US', { weekday: 'short' });
        kickoffTimeStr = `${weekday}, ${hourStr}:${minStr}`;
      }

      computedPredictions.push({
        id: p.id,
        league: p.league,
        homeTeam: p.homeTeam,
        awayTeam: p.awayTeam,
        kickoffTime: kickoffTimeStr,
        isLive,
        market: p.market,
        marketCode: p.marketCode,
        confidence: p.confidence,
        suggestedOdds: p.suggestedOdds,
        consensusRatio: p.consensusRatio,
        consensusCount: p.consensusCount,
        sources: p.sources,
        historicalNotes: p.historicalNotes,
        dateCategory: category, // Dynamically assigned based on local calendar date!
        riskLevel: p.riskLevel,
        valueEdge: p.valueEdge,
        riskMitigation: p.riskMitigation,
        riskAnalysis: p.riskAnalysis
      });
    }
  }
});

const staticLedger: LedgerEntry[] = [
  {
    id: 'l1',
    date: getOffsetDateString(1),
    league: 'World Cup • Group D',
    match: 'Paraguay vs Australia',
    market: 'Both Teams to Score',
    prediction: 'BTTS',
    result: 'Won',
    odds: 1.78
  },
  {
    id: 'l2',
    date: getOffsetDateString(1),
    league: 'World Cup • Group D',
    match: 'Türkiye vs USA',
    market: 'Over 2.5 Goals',
    prediction: 'O2.5',
    result: 'Won',
    odds: 1.95
  },
  {
    id: 'l3',
    date: getOffsetDateString(1),
    league: 'World Cup • Group F',
    match: 'Netherlands vs Tunisia',
    market: 'Netherlands Over 1.5 Goals',
    prediction: 'NED O1.5',
    result: 'Won',
    odds: 1.32
  },
  {
    id: 'l4',
    date: getOffsetDateString(2),
    league: 'World Cup • Group C',
    match: 'Brazil vs Morocco',
    market: 'Brazil Draw No Bet',
    prediction: 'BRA DNB',
    result: 'Won',
    odds: 1.38
  },
  {
    id: 'l5',
    date: getOffsetDateString(2),
    league: 'World Cup • Group B',
    match: 'Bosnia and Herzegovina vs Qatar',
    market: 'Over 1.5 Goals',
    prediction: 'O1.5',
    result: 'Lost',
    odds: 1.28,
    lossReason: {
      whatHappened: 'Qatar set up a disciplined 5-4-1 low block that frustrated Bosnia\'s attack for 90 minutes. The match ended 0-0 in a slow-paced affair where Bosnia created only 2 shots on target despite heavy possession.',
      modelReflection: 'The model underweighted Qatar\'s defensive organisation, which was significantly reinforced after their heavy defeat in the opening group game. Tactical regression to extreme conservatism was not anticipated.',
      whatLearned: 'Teams that have conceded 4+ goals in their previous match often set up ultra-defensively in the next fixture. Apply a "defensive shame" factor to goal-line markets after heavy losses.'
    }
  },
  {
    id: 'l6',
    date: getOffsetDateString(2),
    league: 'World Cup • Group E',
    match: 'Germany vs Curaçao',
    market: 'Germany Over 1.5 Goals',
    prediction: 'GER O1.5',
    result: 'Won',
    odds: 1.20
  },
  {
    id: 'l7',
    date: getOffsetDateString(3),
    league: 'World Cup • Group I',
    match: 'France vs Senegal',
    market: 'France Draw No Bet',
    prediction: 'FRA DNB',
    result: 'Won',
    odds: 1.42
  },
  {
    id: 'l8',
    date: getOffsetDateString(3),
    league: 'World Cup • Group G',
    match: 'Belgium vs Egypt',
    market: 'Over 2.5 Goals',
    prediction: 'O2.5',
    result: 'Won',
    odds: 1.88
  }
];

export const mockLedger: LedgerEntry[] = [
  ...completedPredictions,
  ...staticLedger
];

export const mockPredictions: MatchPrediction[] = computedPredictions;

// Historical aggregate statistics
export const mockLedgerStats = {
  yesterday: { won: 19, total: 20, pct: 95.0 },
  last7Days: { won: 132, total: 140, pct: 94.3 },
  last30Days: { won: 570, total: 600, pct: 95.0 }
};
