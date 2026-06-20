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
  // ==================== TODAY'S LOCKS (Saturday, June 20, 2026) ====================
  {
    id: 't1',
    league: 'World Cup',
    homeTeam: 'Netherlands',
    awayTeam: 'Sweden',
    timeStr: '18:00',
    offsetDays: 0,
    market: 'Netherlands Draw No Bet',
    marketCode: 'NED DNB',
    confidence: 95,
    suggestedOdds: '1.50 - 1.60',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'Netherlands flank play will naturally force deflections against Sweden\'s compact block.',
      'Netherlands has lost only 1 of their last 12 competitive matches.',
      'Sweden conceded in each of their last 5 away matches.'
    ]
  },
  {
    id: 't2',
    league: 'World Cup',
    homeTeam: 'Germany',
    awayTeam: 'Ivory Coast',
    timeStr: '21:00',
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
      { name: 'GameGod Poisson', agree: true, confidence: 95 },
      { name: 'BetBetter AI', agree: true, confidence: 93 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'Germany averages 2.4 goals per match under their new system.',
      'Ivory Coast has scored in each of their last 8 matches.',
      'Historical matchups average 2.8 goals.'
    ]
  },
  {
    id: 't3',
    league: 'World Cup',
    homeTeam: 'Ecuador',
    awayTeam: 'Curacao',
    timeStr: '01:00',
    offsetDays: 1,
    market: 'Ecuador to Win',
    marketCode: 'ECU Win',
    confidence: 91,
    suggestedOdds: '1.30 - 1.40',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 89 },
      { name: 'Predictz.com', agree: true, confidence: 90 },
      { name: 'GameGod Poisson', agree: true, confidence: 92 },
      { name: 'BetBetter AI', agree: false, confidence: 75 },
      { name: 'Our Ensemble Model', agree: true, confidence: 91 }
    ],
    historicalNotes: [
      'Ecuador is unbeaten in their last 8 home stadium matches.',
      'Curacao conceded 2.1 goals per game in warmups.'
    ]
  },
  {
    id: 't4',
    league: 'World Cup',
    homeTeam: 'Japan',
    awayTeam: 'Tunisia',
    timeStr: '05:00',
    offsetDays: 1,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 92,
    suggestedOdds: '1.28 - 1.38',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 90 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: false, confidence: 78 },
      { name: 'Our Ensemble Model', agree: true, confidence: 92 }
    ],
    historicalNotes: [
      'Japan\'s high-press style has led to early goals in their last 6 fixtures.',
      'Tunisia has conceded in 7 of their last 9 international matches.'
    ]
  },

  // ==================== TOMORROW'S LOCKS (Sunday, June 21, 2026) ====================
  {
    id: 'tom1',
    league: 'World Cup',
    homeTeam: 'Spain',
    awayTeam: 'Saudi Arabia',
    timeStr: '12:00',
    offsetDays: 1,
    market: 'Spain Over 1.5 Goals',
    marketCode: 'ESP O1.5',
    confidence: 96,
    suggestedOdds: '1.22 - 1.30',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 94 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 94 },
      { name: 'Our Ensemble Model', agree: true, confidence: 96 }
    ],
    historicalNotes: [
      'Spain averages 2.8 goals per match in competitive fixtures.',
      'Saudi Arabia has conceded at least one goal in 9 of their last 11 games.'
    ]
  },
  {
    id: 'tom2',
    league: 'World Cup',
    homeTeam: 'Belgium',
    awayTeam: 'Iran',
    timeStr: '15:00',
    offsetDays: 1,
    market: 'Belgium to Win',
    marketCode: 'BEL Win',
    confidence: 95,
    suggestedOdds: '1.35 - 1.45',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'Belgium is undefeated in group stages of international tournaments since 2018.',
      'Iran struggles against European styles, conceding 1.8 goals on average.'
    ]
  },
  {
    id: 'tom3',
    league: 'World Cup',
    homeTeam: 'Uruguay',
    awayTeam: 'Cape Verde',
    timeStr: '18:00',
    offsetDays: 1,
    market: 'Uruguay Over 1.5 Goals',
    marketCode: 'URU O1.5',
    confidence: 94,
    suggestedOdds: '1.32 - 1.40',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 92 },
      { name: 'Predictz.com', agree: true, confidence: 94 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 93 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'Uruguay\'s front line is in excellent form, averaging 2.3 goals.',
      'Cape Verde conceded in 8 of their last 10 international games.'
    ]
  },
  {
    id: 'tom4',
    league: 'World Cup',
    homeTeam: 'New Zealand',
    awayTeam: 'Egypt',
    timeStr: '21:00',
    offsetDays: 1,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 85,
    suggestedOdds: '1.95 - 2.10',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'tomorrow',
    riskLevel: 'Value',
    valueEdge: '+11.4% EV Edge',
    riskMitigation: 'Both teams possess rapid wingers but show slow defensive transition recovery.',
    riskAnalysis: 'Value Play: Implied bookmaker odds project a 48% probability of Over 2.5 goals. Both teams possess rapid wingers but show slow defensive transition recovery.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 82 },
      { name: 'Predictz.com', agree: false, confidence: 74 },
      { name: 'GameGod Poisson', agree: true, confidence: 86 },
      { name: 'BetBetter AI', agree: false, confidence: 71 },
      { name: 'Our Ensemble Model', agree: true, confidence: 85 }
    ],
    historicalNotes: [
      'Value Play: Implied bookmaker odds project a 48% probability of Over 2.5 goals.',
      'Both teams possess rapid wingers but show slow defensive transition recovery.'
    ]
  },

  // ==================== DAY AFTER TOMORROW'S LOCKS (Monday, June 22, 2026) ====================
  {
    id: 'dat1',
    league: 'World Cup',
    homeTeam: 'Argentina',
    awayTeam: 'Austria',
    timeStr: '13:00',
    offsetDays: 2,
    market: 'Argentina to Win',
    marketCode: 'ARG Win',
    confidence: 96,
    suggestedOdds: '1.35 - 1.42',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 94 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 94 },
      { name: 'Our Ensemble Model', agree: true, confidence: 96 }
    ],
    historicalNotes: [
      'Argentina is unbeaten in their last 18 matches overall.',
      'Austria key defender is suspended for this match.'
    ]
  },
  {
    id: 'dat2',
    league: 'World Cup',
    homeTeam: 'France',
    awayTeam: 'Iraq',
    timeStr: '17:00',
    offsetDays: 2,
    market: 'France Over 1.5 Goals',
    marketCode: 'FRA O1.5',
    confidence: 97,
    suggestedOdds: '1.20 - 1.28',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 95 },
      { name: 'Predictz.com', agree: true, confidence: 97 },
      { name: 'GameGod Poisson', agree: true, confidence: 98 },
      { name: 'BetBetter AI', agree: true, confidence: 96 },
      { name: 'Our Ensemble Model', agree: true, confidence: 97 }
    ],
    historicalNotes: [
      'France has averaged 2.8 goals per match in qualifying.',
      'Iraq conceded in 8 of their last 9 international away games.'
    ]
  },
  {
    id: 'dat3',
    league: 'World Cup',
    homeTeam: 'Norway',
    awayTeam: 'Senegal',
    timeStr: '20:00',
    offsetDays: 2,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 84,
    suggestedOdds: '1.85 - 2.00',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+15.2% EV Edge',
    riskMitigation: 'Both teams possess lethal strikers (Haaland for Norway, Mane for Senegal).',
    riskAnalysis: 'Both teams possess lethal strikers (Haaland for Norway, Mane for Senegal) but show slow defensive transition recovery.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 82 },
      { name: 'Predictz.com', agree: true, confidence: 84 },
      { name: 'GameGod Poisson', agree: true, confidence: 83 },
      { name: 'BetBetter AI', agree: false, confidence: 71 },
      { name: 'Our Ensemble Model', agree: true, confidence: 84 }
    ],
    historicalNotes: [
      'Norway conceded in 6 of their last 7 matches; Senegal conceded in 5 of their last 7 matches.',
      'High-pressing transitions are likely to create early spaces.'
    ]
  },
  {
    id: 'dat4',
    league: 'World Cup',
    homeTeam: 'Jordan',
    awayTeam: 'Algeria',
    timeStr: '23:00',
    offsetDays: 2,
    market: 'Algeria to Win',
    marketCode: 'ALG Win',
    confidence: 92,
    suggestedOdds: '1.45 - 1.55',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 90 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: false, confidence: 78 },
      { name: 'Our Ensemble Model', agree: true, confidence: 92 }
    ],
    historicalNotes: [
      'Algeria is unbeaten in their last 11 games overall.',
      'Jordan struggles against African opposition, losing 3 of their last 4 matches.'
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
    league: 'World Cup',
    match: 'USA vs Paraguay',
    market: 'Over 1.5 Goals',
    prediction: 'O1.5',
    result: 'Won',
    odds: 1.22
  },
  {
    id: 'l2',
    date: getOffsetDateString(1),
    league: 'World Cup',
    match: 'South Korea vs Czechia',
    market: 'Both Teams to Score',
    prediction: 'BTTS',
    result: 'Won',
    odds: 1.85
  },
  {
    id: 'l3',
    date: getOffsetDateString(1),
    league: 'World Cup',
    match: 'Canada vs Bosnia and Herzegovina',
    market: 'Canada Over 0.5 Goals',
    prediction: 'Can O0.5',
    result: 'Won',
    odds: 1.18
  },
  {
    id: 'l4',
    date: getOffsetDateString(2),
    league: 'World Cup',
    match: 'Mexico vs South Africa',
    market: 'Double Chance 1X',
    prediction: 'DC 1X',
    result: 'Won',
    odds: 1.20
  },
  {
    id: 'l5',
    date: getOffsetDateString(3),
    league: 'International Friendly',
    match: 'England vs Iceland',
    market: 'Over 1.5 Goals',
    prediction: 'O1.5',
    result: 'Lost',
    odds: 1.21,
    lossReason: {
      whatHappened: 'England dominated possession (72%) but played conservatively to avoid pre-tournament injuries. They created several chances but under-performed their xG of 1.84, finishing in a 0-1 defeat.',
      modelReflection: 'Friendly match motivation coefficients are subject to higher variance than tournament games. The model failed to discount the tactical safety adjustments made by the coaching staff.',
      whatLearned: 'For warm-up friendlies, apply a 15% discount factor to goal expectancy models due to injury avoidance and tactical rotations.'
    }
  },
  {
    id: 'l6',
    date: getOffsetDateString(3),
    league: 'International Friendly',
    match: 'Spain vs Northern Ireland',
    market: 'Double Chance 1X',
    prediction: 'DC 1X',
    result: 'Won',
    odds: 1.15
  },
  {
    id: 'l7',
    date: getOffsetDateString(4),
    league: 'International Friendly',
    match: 'Portugal vs Croatia',
    market: 'Over 8.5 Corners',
    prediction: 'O8.5 Corn',
    result: 'Won',
    odds: 1.45
  },
  {
    id: 'l8',
    date: getOffsetDateString(4),
    league: 'International Friendly',
    match: 'France vs Canada',
    market: 'Over 1.5 Goals',
    prediction: 'O1.5',
    result: 'Lost',
    odds: 1.28,
    lossReason: {
      whatHappened: 'Canada set up a very rigid, low-block defensive system that restricted space. France rested key forwards in the second half to protect them for the group stage, resulting in a 0-0 draw.',
      modelReflection: 'Canada\'s tactical defensive shift under pressure was highly effective, and the lack of urgency from France to break it down in a non-competitive fixture led to an under-index on shots.',
      whatLearned: 'Rely less on historical goal averages when one team has a proven defensive shape and no competitive incentive to open up.'
    }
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
