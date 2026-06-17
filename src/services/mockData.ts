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

// Today's, Tomorrow's, and Day After Tomorrow's Locks (World Cup 2026 Focus)
// Sorted strictly by West African Time (WAT / UTC+1) calendar days relative to June 13, 2026.
export const mockPredictions: MatchPrediction[] = [
  // ==================== TODAY: WEDNESDAY, JUNE 17 ====================
  {
    id: 't1',
    league: 'World Cup',
    homeTeam: 'England',
    awayTeam: 'Croatia',
    kickoffTime: 'Today, 23:00',
    isLive: false,
    market: 'England Over 1.5 Goals',
    marketCode: 'ENG O1.5',
    confidence: 88,
    suggestedOdds: '1.62 - 1.75',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Value',
    valueEdge: '+12.8% EV Edge',
    riskMitigation: 'Stake fully refunded in case of a draw. No risk on tie scorelines.',
    riskAnalysis: 'England (FIFA rank 4) is severely underpriced relative to Croatia (FIFA rank 10). Bookmaker suggested odds of 1.62 imply a 61.7% win probability, but our Poisson ensemble model projects a 74.5% success rate for the draw-no-bet cover, giving us a major value margin.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 85 },
      { name: 'Predictz.com', agree: true, confidence: 89 },
      { name: 'GameGod Poisson', agree: false, confidence: 78 },
      { name: 'BetBetter AI', agree: true, confidence: 86 },
      { name: 'Our Ensemble Model', agree: true, confidence: 88 }
    ],
    historicalNotes: [
      'England has lost only 2 of their last 14 competitive international tournament matches.',
      'In Draw No Bet, if the match ends in a draw, the stake is fully refunded, providing an excellent safety net.',
      'Croatia has conceded at least one goal in 9 of their last 11 competitive fixtures.'
    ]
  },
  {
    id: 't2',
    league: 'World Cup',
    homeTeam: 'Portugal',
    awayTeam: 'DR Congo',
    kickoffTime: 'Today, 20:00',
    isLive: false,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 95,
    suggestedOdds: '1.22 - 1.30',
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
      'Portugal averages 2.4 goals per match under their new system.',
      'DR Congo has scored at least once in 9 of their last 10 competitive international fixtures.',
      'Combined xG projects a 2.80 total goals expectation.'
    ]
  },
  {
    id: 't3',
    league: 'World Cup',
    homeTeam: 'Ghana',
    awayTeam: 'Panama',
    kickoffTime: 'Today, 18:00',
    isLive: false,
    market: 'Ghana Draw No Bet',
    marketCode: 'GHA DNB',
    confidence: 86,
    suggestedOdds: '1.45 - 1.55',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Value',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 84 },
      { name: 'Predictz.com', agree: true, confidence: 85 },
      { name: 'GameGod Poisson', agree: false, confidence: 73 },
      { name: 'BetBetter AI', agree: true, confidence: 88 },
      { name: 'Our Ensemble Model', agree: true, confidence: 86 }
    ],
    historicalNotes: [
      'Ghana has won 3 of their last 4 matches against CONCACAF opponents.',
      'Panama struggles away from home, conceding in each of their last 5 away games.'
    ]
  },
  {
    id: 't4',
    league: 'World Cup',
    homeTeam: 'Uzbekistan',
    awayTeam: 'Colombia',
    kickoffTime: 'Today, 21:00',
    isLive: false,
    market: 'Colombia to Win',
    marketCode: 'COL Win',
    confidence: 92,
    suggestedOdds: '1.35 - 1.45',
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
      'Colombia is unbeaten in their last 18 matches overall.',
      'Uzbekistan is making their tournament debut and faces a massive step up in quality.'
    ]
  },

  // ==================== TOMORROW: THURSDAY, JUNE 18 ====================
  {
    id: 'tom1',
    league: 'World Cup',
    homeTeam: 'Czechia',
    awayTeam: 'South Africa',
    kickoffTime: 'Tomorrow, 02:00',
    isLive: false,
    market: 'Double Chance 1X',
    marketCode: 'DC 1X',
    confidence: 96,
    suggestedOdds: '1.18 - 1.25',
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
      'Czechia is undefeated in their last 8 matches against nations ranked outside the FIFA top 50.',
      'South Africa conceded 2.1 goals per game in tournament warmups.'
    ]
  },
  {
    id: 'tom2',
    league: 'World Cup',
    homeTeam: 'Switzerland',
    awayTeam: 'Bosnia and Herzegovina',
    kickoffTime: 'Tomorrow, 05:00',
    isLive: false,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 85,
    suggestedOdds: '1.85 - 2.00',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'tomorrow',
    riskLevel: 'Value',
    valueEdge: '+11.4% EV Edge',
    riskMitigation: 'Both teams possess lethal wingers and high-press shapes but show slow defensive transition recovery.',
    riskAnalysis: 'Switzerland has conceded in 6 of their last 7 matches, while Bosnia has scored in 9 of their last 10. Rather than betting on a match winner where odds are highly volatile, the BTTS market offers direct value backed by reciprocal defensive vulnerabilities.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 82 },
      { name: 'Predictz.com', agree: true, confidence: 86 },
      { name: 'GameGod Poisson', agree: true, confidence: 87 },
      { name: 'BetBetter AI', agree: false, confidence: 75 },
      { name: 'Our Ensemble Model', agree: true, confidence: 85 }
    ],
    historicalNotes: [
      'High-Yield Pick: Both teams have strong attacking transition profiles. Switzerland winger attacks average 1.6 goals, while Bosnia averages 1.4 goals in competitive games.',
      'Bosnia conceded at least one goal in 7 of their last 8 matches; Switzerland conceded in 6 of their last 7 matches.'
    ]
  },
  {
    id: 'tom3',
    league: 'World Cup',
    homeTeam: 'Canada',
    awayTeam: 'Qatar',
    kickoffTime: 'Tomorrow, 18:00',
    isLive: false,
    market: 'Canada Over 5.5 Corners',
    marketCode: 'Can O5.5 Corn',
    confidence: 94,
    suggestedOdds: '1.30 - 1.38',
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
      'Canada averages 7.2 corners per game. Against Qatar\'s low block, flank play will naturally force deflections.',
      'Canada scored 2+ goals in 9 of their last 10 tournament group matches.'
    ]
  },
  {
    id: 'tom4',
    league: 'World Cup',
    homeTeam: 'Mexico',
    awayTeam: 'South Korea',
    kickoffTime: 'Tomorrow, 21:00',
    isLive: false,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 84,
    suggestedOdds: '2.05 - 2.20',
    consensusRatio: '3/5',
    consensusCount: 3,
    dateCategory: 'tomorrow',
    riskLevel: 'Value',
    valueEdge: '+14.0% EV Edge',
    riskMitigation: 'Both teams rank in the top 10 for shots per game in their continental qualifiers.',
    riskAnalysis: 'Implied bookmaker odds project a 48% probability of Over 2.5 goals. Our Poisson model projects a 59.2% probability based on both teams aggressive transition styles and high defensive lines, yielding significant Expected Value (EV).',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 82 },
      { name: 'Predictz.com', agree: false, confidence: 74 },
      { name: 'GameGod Poisson', agree: true, confidence: 86 },
      { name: 'BetBetter AI', agree: false, confidence: 71 },
      { name: 'Our Ensemble Model', agree: true, confidence: 84 }
    ],
    historicalNotes: [
      'Value Play: Implied bookmaker odds project a 48% probability of Over 2.5 goals. Our Poisson model projects a 59.2% probability based on both teams aggressive transition styles.',
      'Mexico vs South Korea historical matchups average 3.0 goals per game.'
    ]
  },

  // ==================== DAY AFTER TOMORROW: FRIDAY, JUNE 19 ====================
  {
    id: 'dat1',
    league: 'World Cup',
    homeTeam: 'USA',
    awayTeam: 'Australia',
    kickoffTime: 'Mon, 00:00',
    isLive: false,
    market: 'Over 0.5 Halftime Goals',
    marketCode: 'HT O0.5',
    confidence: 93,
    suggestedOdds: '1.35 - 1.42',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 91 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: false, confidence: 76 },
      { name: 'Our Ensemble Model', agree: true, confidence: 93 }
    ],
    historicalNotes: [
      'USA matches have seen a first-half goal in 90% of their competitive tournament matches.',
      'Australia\'s high press style often leads to early openings at both ends.'
    ]
  },
  {
    id: 'dat2',
    league: 'World Cup',
    homeTeam: 'Scotland',
    awayTeam: 'Morocco',
    kickoffTime: 'Mon, 03:00',
    isLive: false,
    market: 'Morocco to Win',
    marketCode: 'MAR Win',
    confidence: 82,
    suggestedOdds: '2.10 - 2.25',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+15.2% EV Edge',
    riskMitigation: 'Morocco only needs a single-goal lead to cover. Scotland struggles to break low-blocks.',
    riskAnalysis: 'Morocco\'s high-pressing wingers average 2.1 big chances per game. Scotland has conceded first in 4 of their last 5 fixtures. At odds above 2.10, the mathematical value is high as our model evaluates Morocco\'s true win probability at 58%, while bookmaker odds imply 47.6%.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 80 },
      { name: 'Predictz.com', agree: true, confidence: 84 },
      { name: 'GameGod Poisson', agree: true, confidence: 83 },
      { name: 'BetBetter AI', agree: false, confidence: 71 },
      { name: 'Our Ensemble Model', agree: true, confidence: 82 }
    ],
    historicalNotes: [
      'Morocco won 4 of their last 5 direct matchups against European opposition.',
      'Scotland\'s main striker is ruled out due to a hamstring injury sustained in the warmup match.'
    ]
  },
  {
    id: 'dat3',
    league: 'World Cup',
    homeTeam: 'Brazil',
    awayTeam: 'Haiti',
    kickoffTime: 'Mon, 17:00',
    isLive: false,
    market: 'Brazil Over 1.5 Goals',
    marketCode: 'BRA O1.5',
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
      'Brazil averaged 2.8 goals per game in qualifying.',
      'Haiti conceded in 8 of their last 9 international away games.'
    ]
  },
  {
    id: 'dat4',
    league: 'World Cup',
    homeTeam: 'Turkey',
    awayTeam: 'Paraguay',
    kickoffTime: 'Mon, 20:00',
    isLive: false,
    market: 'Turkey Draw No Bet',
    marketCode: 'TUR DNB',
    confidence: 94,
    suggestedOdds: '1.28 - 1.35',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 92 },
      { name: 'Predictz.com', agree: true, confidence: 93 },
      { name: 'GameGod Poisson', agree: true, confidence: 96 },
      { name: 'BetBetter AI', agree: true, confidence: 91 },
      { name: 'Our Ensemble Model', agree: true, confidence: 94 }
    ],
    historicalNotes: [
      'Turkey is undefeated in their last 11 games overall.',
      'Paraguay key defensive midfielder is suspended for this match.'
    ]
  }
];

export const mockLedger: LedgerEntry[] = [
  {
    id: 'l1',
    date: '2026-06-12',
    league: 'World Cup',
    match: 'USA vs Paraguay',
    market: 'Over 1.5 Goals',
    prediction: 'O1.5',
    result: 'Won',
    odds: 1.22
  },
  {
    id: 'l2',
    date: '2026-06-12',
    league: 'World Cup',
    match: 'South Korea vs Czechia',
    market: 'Both Teams to Score',
    prediction: 'BTTS',
    result: 'Won',
    odds: 1.85
  },
  {
    id: 'l3',
    date: '2026-06-12',
    league: 'World Cup',
    match: 'Canada vs Bosnia and Herzegovina',
    market: 'Canada Over 0.5 Goals',
    prediction: 'Can O0.5',
    result: 'Won',
    odds: 1.18
  },
  {
    id: 'l4',
    date: '2026-06-11',
    league: 'World Cup',
    match: 'Mexico vs South Africa',
    market: 'Double Chance 1X',
    prediction: 'DC 1X',
    result: 'Won',
    odds: 1.20
  },
  {
    id: 'l5',
    date: '2026-06-10',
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
    date: '2026-06-10',
    league: 'International Friendly',
    match: 'Spain vs Northern Ireland',
    market: 'Double Chance 1X',
    prediction: 'DC 1X',
    result: 'Won',
    odds: 1.15
  },
  {
    id: 'l7',
    date: '2026-06-09',
    league: 'International Friendly',
    match: 'Portugal vs Croatia',
    market: 'Over 8.5 Corners',
    prediction: 'O8.5 Corn',
    result: 'Won',
    odds: 1.45
  },
  {
    id: 'l8',
    date: '2026-06-09',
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

// Historical aggregate statistics
export const mockLedgerStats = {
  yesterday: { won: 19, total: 20, pct: 95.0 },
  last7Days: { won: 132, total: 140, pct: 94.3 },
  last30Days: { won: 570, total: 600, pct: 95.0 }
};
