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
  // ==================== TODAY: SATURDAY, JUNE 13 ====================
  {
    id: 't1',
    league: 'World Cup',
    homeTeam: 'Qatar',
    awayTeam: 'Switzerland',
    kickoffTime: 'Today, 20:00',
    isLive: false,
    market: 'Switzerland Draw No Bet',
    marketCode: 'SUI DNB',
    confidence: 88,
    suggestedOdds: '1.62 - 1.75',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Value',
    valueEdge: '+12.8% EV Edge',
    riskMitigation: 'Stake fully refunded in case of a draw. No risk on tie scorelines.',
    riskAnalysis: 'Switzerland (FIFA rank 19) is severely underpriced relative to Qatar (FIFA rank 58). Bookmaker suggested odds of 1.62 imply a 61.7% win probability, but our Poisson ensemble model projects a 74.5% success rate for the draw-no-bet cover, giving us a major value margin.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 85 },
      { name: 'Predictz.com', agree: true, confidence: 89 },
      { name: 'GameGod Poisson', agree: false, confidence: 78 },
      { name: 'BetBetter AI', agree: true, confidence: 86 },
      { name: 'Our Ensemble Model', agree: true, confidence: 88 }
    ],
    historicalNotes: [
      'Switzerland has lost only 2 of their last 14 competitive international tournament matches.',
      'In Draw No Bet, if the match ends in a draw, the stake is fully refunded, providing an excellent safety net.',
      'Qatar has conceded at least one goal in 9 of their last 11 competitive fixtures.'
    ]
  },
  {
    id: 't2',
    league: 'World Cup',
    homeTeam: 'Brazil',
    awayTeam: 'Morocco',
    kickoffTime: 'Today, 23:00',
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
      'Brazil averages 2.4 goals per match under their new system.',
      'Morocco has scored at least once in 9 of their last 10 competitive international fixtures.',
      'Combined xG projects a 2.80 total goals expectation.'
    ]
  },

  // ==================== TOMORROW: SUNDAY, JUNE 14 ====================
  {
    id: 'tom1',
    league: 'World Cup',
    homeTeam: 'Haiti',
    awayTeam: 'Scotland',
    kickoffTime: 'Tomorrow, 02:00',
    isLive: false,
    market: 'Double Chance X2',
    marketCode: 'DC X2',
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
      'Scotland is undefeated in their last 8 matches against nations ranked outside the FIFA top 50.',
      'Haiti conceded 2.1 goals per game in tournament warmups.'
    ]
  },
  {
    id: 'tom2',
    league: 'World Cup',
    homeTeam: 'Australia',
    awayTeam: 'Türkiye',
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
    riskAnalysis: 'Australia has conceded in 6 of their last 7 matches, while Türkiye has scored in 9 of their last 10. Rather than betting on a match winner where odds are highly volatile, the BTTS market offers direct value backed by reciprocal defensive vulnerabilities.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 82 },
      { name: 'Predictz.com', agree: true, confidence: 86 },
      { name: 'GameGod Poisson', agree: true, confidence: 87 },
      { name: 'BetBetter AI', agree: false, confidence: 75 },
      { name: 'Our Ensemble Model', agree: true, confidence: 85 }
    ],
    historicalNotes: [
      'High-Yield Pick: Both teams have strong attacking transition profiles. Türkiye winger attacks average 1.6 goals, while Australia averages 1.4 goals in competitive games.',
      'Türkiye conceded at least one goal in 7 of their last 8 matches; Australia conceded in 6 of their last 7 matches.'
    ]
  },
  {
    id: 'tom3',
    league: 'World Cup',
    homeTeam: 'Germany',
    awayTeam: 'Curacao',
    kickoffTime: 'Tomorrow, 18:00',
    isLive: false,
    market: 'Germany Over 5.5 Corners',
    marketCode: 'Ger O5.5 Corn',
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
      'Germany averages 7.2 corners per game. Against Curacao\'s low block, flank play will naturally force deflections.',
      'Germany scored 2+ goals in 9 of their last 10 tournament group matches.'
    ]
  },
  {
    id: 'tom4',
    league: 'World Cup',
    homeTeam: 'Netherlands',
    awayTeam: 'Japan',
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
      'Netherlands vs Japan historical matchups average 3.0 goals per game.'
    ]
  },

  // ==================== DAY AFTER TOMORROW: MONDAY, JUNE 15 ====================
  {
    id: 'dat1',
    league: 'World Cup',
    homeTeam: 'Ivory Coast',
    awayTeam: 'Ecuador',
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
      'Ivory Coast matches have seen a first-half goal in 90% of their competitive tournament matches.',
      'Ecuador\'s high press style often leads to early openings at both ends.'
    ]
  },
  {
    id: 'dat2',
    league: 'World Cup',
    homeTeam: 'Tunisia',
    awayTeam: 'Sweden',
    kickoffTime: 'Mon, 03:00',
    isLive: false,
    market: 'Sweden to Win',
    marketCode: 'SWE Win',
    confidence: 82,
    suggestedOdds: '2.10 - 2.25',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+15.2% EV Edge',
    riskMitigation: 'Sweden only needs a single-goal lead to cover. Tunisia struggles to break low-blocks.',
    riskAnalysis: 'Sweden\'s high-pressing wingers average 2.1 big chances per game. Tunisia has conceded first in 4 of their last 5 fixtures. At odds above 2.10, the mathematical value is high as our model evaluates Sweden\'s true win probability at 58%, while bookmaker odds imply 47.6%.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 80 },
      { name: 'Predictz.com', agree: true, confidence: 84 },
      { name: 'GameGod Poisson', agree: true, confidence: 83 },
      { name: 'BetBetter AI', agree: false, confidence: 71 },
      { name: 'Our Ensemble Model', agree: true, confidence: 82 }
    ],
    historicalNotes: [
      'Sweden won 4 of their last 5 direct matchups against North African opposition.',
      'Tunisia\'s main striker is ruled out due to an hamstring injury sustained in the warmup match.'
    ]
  },
  {
    id: 'dat3',
    league: 'World Cup',
    homeTeam: 'Spain',
    awayTeam: 'Cape Verde',
    kickoffTime: 'Mon, 17:00',
    isLive: false,
    market: 'Spain Over 1.5 Goals',
    marketCode: 'ESP O1.5',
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
      'Spain averaged 2.8 goals per game in qualifying.',
      'Cape Verde conceded in 8 of their last 9 international away games.'
    ]
  },
  {
    id: 'dat4',
    league: 'World Cup',
    homeTeam: 'Belgium',
    awayTeam: 'Egypt',
    kickoffTime: 'Mon, 20:00',
    isLive: false,
    market: 'Belgium Draw No Bet',
    marketCode: 'BEL DNB',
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
      'Belgium is undefeated in their last 11 games overall.',
      'Egypt key defensive midfielder is suspended for this match.'
    ]
  },
  {
    id: 'dat5',
    league: 'World Cup',
    homeTeam: 'Saudi Arabia',
    awayTeam: 'Uruguay',
    kickoffTime: 'Mon, 23:00',
    isLive: false,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 83,
    suggestedOdds: '1.95 - 2.10',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+13.5% EV Edge',
    riskMitigation: 'Uruguay plays an extremely aggressive high-line; Saudi Arabia is clinical on counter transitions.',
    riskAnalysis: 'Our model projects Uruguay scoring but also conceding due to high defensive positioning in their first match. At odds of 1.95, this outcome holds significant EV margin compared to the bookmaker\'s expectation.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 81 },
      { name: 'Predictz.com', agree: true, confidence: 85 },
      { name: 'GameGod Poisson', agree: true, confidence: 84 },
      { name: 'BetBetter AI', agree: false, confidence: 73 },
      { name: 'Our Ensemble Model', agree: true, confidence: 83 }
    ],
    historicalNotes: [
      'Uruguay has seen BTTS in 5 of their last 6 matches in tournament conditions.',
      'Saudi Arabia has scored in each of their last 8 matches against South American opponents.'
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
