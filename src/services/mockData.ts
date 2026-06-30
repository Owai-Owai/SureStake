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
  // ==================== TODAY'S LOCKS (Sunday, June 28, 2026) ====================
  {
    id: 't1',
    league: 'World Cup • Round of 32',
    homeTeam: 'South Africa',
    awayTeam: 'Canada',
    timeStr: '19:00',
    offsetDays: 0,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 94,
    suggestedOdds: '1.25 - 1.35',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 92 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 93 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'South Africa scored 5 goals and conceded 4 in their group stage matches.',
      'Canada\'s attacking transition has generated 1.8 expected goals per match.',
      'Their last head-to-head encounter produced 3 goals.'
    ]
  },
  {
    id: 't2',
    league: 'World Cup • Round of 32',
    homeTeam: 'United States',
    awayTeam: 'Bosnia and Herzegovina',
    timeStr: '23:00',
    offsetDays: 0,
    market: 'USA Draw No Bet',
    marketCode: 'USA DNB',
    confidence: 93,
    suggestedOdds: '1.30 - 1.42',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 91 },
      { name: 'Predictz.com', agree: true, confidence: 93 },
      { name: 'GameGod Poisson', agree: true, confidence: 95 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'USA is playing in front of a home crowd at SoFi Stadium in Los Angeles.',
      'Bosnia and Herzegovina qualified as one of the best third-placed teams but conceded 6 goals in groups.',
      'USA remains unbeaten in knockout fixtures on home soil since 2015.'
    ]
  },

  // ==================== TOMORROW'S LOCKS (Monday, June 29, 2026) ====================
  {
    id: 't3',
    league: 'World Cup • Round of 32',
    homeTeam: 'Brazil',
    awayTeam: 'Japan',
    timeStr: '17:00',
    offsetDays: 1,
    market: 'Brazil Draw No Bet',
    marketCode: 'BRA DNB',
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
      'Brazil won their group comfortably, averaging 2.4 expected goals per game.',
      'Japan has conceded in all three of their group games against high-press opposition.',
      'Brazil has never failed to progress from the first knockout round in the modern World Cup format.'
    ]
  },
  {
    id: 't4',
    league: 'World Cup • Round of 32',
    homeTeam: 'Germany',
    awayTeam: 'Paraguay',
    timeStr: '20:30',
    offsetDays: 1,
    market: 'Germany to Win',
    marketCode: 'GER Win',
    confidence: 96,
    suggestedOdds: '1.40 - 1.50',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 94 },
      { name: 'Predictz.com', agree: true, confidence: 96 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 94 },
      { name: 'Our Ensemble Model', agree: true, confidence: 96 }
    ],
    historicalNotes: [
      'Germany scored 8 goals in the group stage, exhibiting the highest shot conversion rate.',
      'Paraguay kept only one clean sheet in a defensively fragile group stage run.',
      'Germany has won 7 of their last 9 knockout matches against South American nations.'
    ]
  },
  {
    id: 'tom1',
    league: 'World Cup • Round of 32',
    homeTeam: 'Netherlands',
    awayTeam: 'Morocco',
    timeStr: '23:00',
    offsetDays: 1,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 91,
    suggestedOdds: '1.28 - 1.38',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 89 },
      { name: 'Predictz.com', agree: true, confidence: 91 },
      { name: 'GameGod Poisson', agree: true, confidence: 93 },
      { name: 'BetBetter AI', agree: false, confidence: 78 },
      { name: 'Our Ensemble Model', agree: true, confidence: 91 }
    ],
    historicalNotes: [
      'Netherlands scored 2+ goals in each of their group stage matches.',
      'Morocco scored in 8 of their last 9 international matches, showing consistent form.',
      'Both sides average over 12 shots per game in this tournament.'
    ]
  },

  // ==================== DAY AFTER TOMORROW'S LOCKS (Tuesday, June 30, 2026) ====================
  {
    id: 'tom2',
    league: 'World Cup • Round of 32',
    homeTeam: 'England',
    awayTeam: 'DR Congo',
    timeStr: '01:00',
    offsetDays: 2,
    market: 'England to Win',
    marketCode: 'ENG Win',
    confidence: 95,
    suggestedOdds: '1.30 - 1.40',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'England conceded zero goals in the group stage, showing defensive solidity.',
      'DR Congo conceded 4 goals against Portugal in their final group match.',
      'England\'s squad depth is fully fit with no suspension issues.'
    ]
  },
  {
    id: 'tom3',
    league: 'World Cup • Round of 32',
    homeTeam: 'Ivory Coast',
    awayTeam: 'Norway',
    timeStr: '20:00',
    offsetDays: 2,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 88,
    suggestedOdds: '1.75 - 1.90',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+12.4% EV Edge',
    riskMitigation: 'Both teams possess world-class individual attacking talent but struggle on defensive transitions.',
    riskAnalysis: 'Value Play: Norway\'s Haaland is in prolific form while Ivory Coast scored in all group stage matches.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 86 },
      { name: 'Predictz.com', agree: true, confidence: 88 },
      { name: 'GameGod Poisson', agree: true, confidence: 90 },
      { name: 'BetBetter AI', agree: false, confidence: 74 },
      { name: 'Our Ensemble Model', agree: true, confidence: 88 }
    ],
    historicalNotes: [
      'Erling Haaland has scored in all 3 of Norway\'s group stage fixtures.',
      'Ivory Coast averaged 1.7 goals per match during their qualifying campaigns.',
      'Norway conceded in all 3 of their group games against weaker opponents.'
    ]
  },
  {
    id: 'tom4',
    league: 'World Cup • Round of 32',
    homeTeam: 'France',
    awayTeam: 'Sweden',
    timeStr: '23:00',
    offsetDays: 2,
    market: 'France Draw No Bet',
    marketCode: 'FRA DNB',
    confidence: 94,
    suggestedOdds: '1.32 - 1.42',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 92 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 91 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'France remains unbeaten against Sweden in their last 6 head-to-head fixtures.',
      'Kylian Mbappé created 11 scoring chances in the group stage.',
      'Sweden struggled in defensive transition against counter-attacks during groups.'
    ]
  },
  {
    id: 'dat1',
    league: 'World Cup • Round of 32',
    homeTeam: 'Mexico',
    awayTeam: 'Ecuador',
    timeStr: '02:00',
    offsetDays: 2,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 87,
    suggestedOdds: '1.85 - 2.00',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+11.2% EV Edge',
    riskMitigation: 'High-intensity continental rivalry with open offensive styles for both teams.',
    riskAnalysis: 'Value Play: Implied probability is set at 47% by bookmakers, but our consensus model evaluates it at 58%.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 85 },
      { name: 'Predictz.com', agree: true, confidence: 87 },
      { name: 'GameGod Poisson', agree: true, confidence: 89 },
      { name: 'BetBetter AI', agree: false, confidence: 73 },
      { name: 'Our Ensemble Model', agree: true, confidence: 87 }
    ],
    historicalNotes: [
      'Mexico\'s group games averaged 2.8 total goals per match.',
      'Ecuador scored 5 goals in the group stage but conceded 4.',
      'Their last 3 competitive meetings all finished with 3 or more goals scored.'
    ]
  },
  {
    id: 'dat2',
    league: 'World Cup • Round of 32',
    homeTeam: 'Belgium',
    awayTeam: 'Senegal',
    timeStr: '04:00',
    offsetDays: 2,
    market: 'Belgium Draw No Bet',
    marketCode: 'BEL DNB',
    confidence: 92,
    suggestedOdds: '1.35 - 1.45',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 90 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: false, confidence: 77 },
      { name: 'Our Ensemble Model', agree: true, confidence: 92 }
    ],
    historicalNotes: [
      'Belgium remained unbeaten in their group stage campaign, conceding only 1 goal.',
      'Senegal\'s squad is missing two key defensive starters due to card accumulation.',
      'Belgium\'s xG of 2.1 per match is one of the highest in the tournament.'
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
