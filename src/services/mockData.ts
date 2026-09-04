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
  // ==================== TODAY'S LOCKS (Saturday, July 18, 2026) ====================
  {
    id: 't1',
    league: 'World Cup • Final Stage',
    homeTeam: 'Loser SF 1',
    awayTeam: 'Loser SF 2',
    timeStr: '23:00',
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
      'The Bronze Medal match is traditionally high-scoring as teams play with less defensive pressure.',
      'Both semifinalists scored in 80% of their games during the tournament.',
      'Their last meeting in a friendly ended with 4 goals scored.'
    ]
  },
  {
    id: 't2',
    league: 'Major League Soccer',
    homeTeam: 'Nashville SC',
    awayTeam: 'Atlanta United',
    timeStr: '19:00',
    offsetDays: 0,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 92,
    suggestedOdds: '1.28 - 1.38',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 90 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: true, confidence: 91 },
      { name: 'Our Ensemble Model', agree: true, confidence: 92 }
    ],
    historicalNotes: [
      'Nashville SC has scored in all of their last 7 home fixtures.',
      'Atlanta United\'s matches have averaged 3.1 total goals this season.',
      'Over 1.5 goals has hit in 90% of head-to-head meetings at Geodis Park.'
    ]
  },
  {
    id: 't3',
    league: 'Major League Soccer',
    homeTeam: 'LA Galaxy',
    awayTeam: 'Los Angeles FC',
    timeStr: '21:30',
    offsetDays: 0,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 93,
    suggestedOdds: '1.50 - 1.65',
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
      'El Trafico is one of the most explosive rivalries in MLS with heavy offensive outputs.',
      'Both teams have scored in 9 of the last 10 meetings between these sides.',
      'LA Galaxy averages 2.1 expected goals at home, while LAFC averages 1.9 away.'
    ]
  },
  {
    id: 't_pl1',
    league: 'Club Friendlies • Premier League',
    homeTeam: 'Manchester United',
    awayTeam: 'Wrexham',
    timeStr: '18:00',
    offsetDays: 0,
    market: 'Manchester United to Win',
    marketCode: 'MUN Win',
    confidence: 94,
    suggestedOdds: '1.30 - 1.40',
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
      'Manchester United starts their pre-season campaign with a strong squad in Helsinki.',
      'Wrexham has conceded 2.1 goals per game in their recent League One fixtures.',
      'This fixture has historically seen Manchester United rotate but maintain dominant possession.'
    ]
  },
  {
    id: 't_pl2',
    league: 'Club Friendlies • Premier League',
    homeTeam: 'Dundee',
    awayTeam: 'Everton',
    timeStr: '16:30',
    offsetDays: 0,
    market: 'Over 1.5 Goals',
    marketCode: 'O1.5',
    confidence: 93,
    suggestedOdds: '1.25 - 1.35',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'today',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 90 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: true, confidence: 91 },
      { name: 'Our Ensemble Model', agree: true, confidence: 93 }
    ],
    historicalNotes: [
      'Dundee has seen over 1.5 goals in 8 of their last 10 home matches.',
      'Everton tends to play highly open transition games during early pre-season friendlies.',
      'Their last meeting in a friendly ended in a 2-2 draw.'
    ]
  },
  {
    id: 't_lal1',
    league: 'Club Friendlies • La Liga',
    homeTeam: 'Real Madrid',
    awayTeam: 'AC Milan',
    timeStr: '20:00',
    offsetDays: 0,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 89,
    suggestedOdds: '1.62 - 1.75',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'today',
    riskLevel: 'Value',
    valueEdge: '+12.4% EV Edge',
    riskMitigation: 'High-profile pre-season tour matches in the USA tend to prioritize offensive showmanship over defensive structure.',
    riskAnalysis: 'Value Play: Both teams boast world-class attacking lines, while central defenders are still building match fitness.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 87 },
      { name: 'Predictz.com', agree: true, confidence: 89 },
      { name: 'GameGod Poisson', agree: true, confidence: 91 },
      { name: 'BetBetter AI', agree: false, confidence: 75 },
      { name: 'Our Ensemble Model', agree: true, confidence: 89 }
    ],
    historicalNotes: [
      'Real Madrid averaged 2.3 goals per game in their previous US summer tour matches.',
      'AC Milan saw over 2.5 goals in 7 of their last 8 friendly fixtures.',
      'Historically, these showcase matches average 3.2 goals per game.'
    ]
  },

  // ==================== TOMORROW'S LOCKS (Sunday, July 19, 2026) ====================
  {
    id: 't4',
    league: 'World Cup • Final Stage',
    homeTeam: 'Winner SF 1',
    awayTeam: 'Winner SF 2',
    timeStr: '21:00',
    offsetDays: 1,
    market: 'Winner SF 1 Draw No Bet',
    marketCode: 'W1 DNB',
    confidence: 95,
    suggestedOdds: '1.35 - 1.45',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'Winner SF 1 enters the final on a 12-match unbeaten streak in international play.',
      'Winner SF 2 has conceded in 4 of their last 5 matches against European opposition.',
      'Historically, the favorite in the World Cup Final has progress/won 80% of the time.'
    ]
  },
  {
    id: 't5',
    league: 'Major League Soccer',
    homeTeam: 'Inter Miami CF',
    awayTeam: 'Chicago Fire FC',
    timeStr: '19:00',
    offsetDays: 1,
    market: 'Over 2.5 Goals',
    marketCode: 'O2.5',
    confidence: 95,
    suggestedOdds: '1.40 - 1.50',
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
      'Inter Miami matches have seen Over 2.5 goals in 85% of games since the return of their primary attacking lineup.',
      'Chicago Fire FC has conceded in all of their away games this season.',
      'Their last meeting ended in a 3-1 victory for Miami.'
    ]
  },
  {
    id: 'tom_pl1',
    league: 'Club Friendlies • Premier League',
    homeTeam: 'Walsall',
    awayTeam: 'Aston Villa',
    timeStr: '18:30',
    offsetDays: 1,
    market: 'Aston Villa to Win',
    marketCode: 'AVL Win',
    confidence: 95,
    suggestedOdds: '1.35 - 1.45',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 93 },
      { name: 'Predictz.com', agree: true, confidence: 95 },
      { name: 'GameGod Poisson', agree: true, confidence: 97 },
      { name: 'BetBetter AI', agree: true, confidence: 92 },
      { name: 'Our Ensemble Model', agree: true, confidence: 95 }
    ],
    historicalNotes: [
      'Aston Villa is field testing their primary squad depth in this local derby.',
      'Walsall lost 4 of their last 6 home fixtures, showing defensive vulnerabilities.',
      'Villa has won their last three pre-season meetings against Walsall by a combined score of 10-1.'
    ]
  },
  {
    id: 'tom_bl1',
    league: 'Club Friendlies • Bundesliga',
    homeTeam: 'Bayern Munich',
    awayTeam: 'Rottach-Egern',
    timeStr: '15:00',
    offsetDays: 1,
    market: 'Over 3.5 Goals',
    marketCode: 'O3.5',
    confidence: 97,
    suggestedOdds: '1.20 - 1.30',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'tomorrow',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 95 },
      { name: 'Predictz.com', agree: true, confidence: 97 },
      { name: 'GameGod Poisson', agree: true, confidence: 99 },
      { name: 'BetBetter AI', agree: true, confidence: 94 },
      { name: 'Our Ensemble Model', agree: true, confidence: 97 }
    ],
    historicalNotes: [
      'Bayern Munich historically scoring huge numbers in this traditional opening pre-season friendly.',
      'Rottach-Egern is a local amateur side that conceded 27 goals to Bayern in a previous meeting.',
      'This match serves strictly as target practice for Bayern\'s attackers.'
    ]
  },
  {
    id: 'tom_pl2',
    league: 'Club Friendlies • Premier League',
    homeTeam: 'Nottingham Forest',
    awayTeam: 'Blackburn Rovers',
    timeStr: '19:00',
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
      'Nottingham Forest conceded in each of their last 6 matches of the previous campaign.',
      'Blackburn Rovers average 1.6 expected goals per match when playing away.',
      'Their matches average 2.7 total goals when meeting in competitive fixtures.'
    ]
  },

  // ==================== DAY AFTER TOMORROW'S LOCKS (Monday, July 20, 2026) ====================
  {
    id: 'tom1',
    league: 'Major League Soccer',
    homeTeam: 'Columbus Crew',
    awayTeam: 'New York City FC',
    timeStr: '18:30',
    offsetDays: 2,
    market: 'Columbus Crew to Win',
    marketCode: 'COL Win',
    confidence: 94,
    suggestedOdds: '1.45 - 1.55',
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
      'Columbus Crew remains unbeaten at Lower.com Field in their last 14 fixtures.',
      'New York City FC has struggled on defensive transitions away from home, conceding 1.7 goals per game.',
      'Columbus has won their last three home fixtures against NYCFC by 2+ goals.'
    ]
  },
  {
    id: 'tom3',
    league: 'Major League Soccer',
    homeTeam: 'FC Cincinnati',
    awayTeam: 'Vancouver Whitecaps',
    timeStr: '19:00',
    offsetDays: 2,
    market: 'FC Cincinnati Draw No Bet',
    marketCode: 'CIN DNB',
    confidence: 91,
    suggestedOdds: '1.30 - 1.40',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 89 },
      { name: 'Predictz.com', agree: true, confidence: 91 },
      { name: 'GameGod Poisson', agree: true, confidence: 93 },
      { name: 'BetBetter AI', agree: false, confidence: 76 },
      { name: 'Our Ensemble Model', agree: true, confidence: 91 }
    ],
    historicalNotes: [
      'FC Cincinnati has one of the strongest defensive home records in MLS this season.',
      'Vancouver Whitecaps averages only 0.9 goals when playing in eastern timezone venues.',
      'Cincinnati has won 4 of their last 5 matchups against Western Conference opposition.'
    ]
  },
  {
    id: 'tom4',
    league: 'Major League Soccer',
    homeTeam: 'Philadelphia Union',
    awayTeam: 'New York Red Bulls',
    timeStr: '20:00',
    offsetDays: 2,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 88,
    suggestedOdds: '1.70 - 1.85',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+11.4% EV Edge',
    riskMitigation: 'High-pressing styles of both teams often result in midfield turnovers and quick transition goals.',
    riskAnalysis: 'Value Play: Implied probability is set at 52% by bookmakers, but our model rates the probability of both teams scoring at 61%.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 86 },
      { name: 'Predictz.com', agree: true, confidence: 88 },
      { name: 'GameGod Poisson', agree: true, confidence: 90 },
      { name: 'BetBetter AI', agree: false, confidence: 73 },
      { name: 'Our Ensemble Model', agree: true, confidence: 88 }
    ],
    historicalNotes: [
      'Philadelphia Union has scored in 92% of their home games but kept only 2 clean sheets.',
      'New York Red Bulls scored in all of their last 6 MLS away fixtures.',
      'Historically, the Eastern Conference derby averages 2.9 goals per match.'
    ]
  },
  {
    id: 'dat_pl1',
    league: 'Club Friendlies • Premier League',
    homeTeam: 'Porto',
    awayTeam: 'Aston Villa',
    timeStr: '19:00',
    offsetDays: 2,
    market: 'Both Teams to Score',
    marketCode: 'BTTS',
    confidence: 88,
    suggestedOdds: '1.70 - 1.85',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Value',
    valueEdge: '+10.5% EV Edge',
    riskMitigation: 'Villa\'s high defensive line will be tested by Porto\'s quick transitions, while Porto is integrating new central defenders.',
    riskAnalysis: 'Value Play: Bookmakers offer 1.70 on BTTS, but our model rates the probability of both teams scoring at 63%.',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 86 },
      { name: 'Predictz.com', agree: true, confidence: 88 },
      { name: 'GameGod Poisson', agree: true, confidence: 90 },
      { name: 'BetBetter AI', agree: false, confidence: 74 },
      { name: 'Our Ensemble Model', agree: true, confidence: 88 }
    ],
    historicalNotes: [
      'Porto scored in all of their home pre-season games in the last three seasons.',
      'Aston Villa has managed only 1 clean sheet in their last 8 away friendly matches.',
      'Both clubs average more than 1.8 goals per match under their current managers.'
    ]
  },
  {
    id: 'dat_lal1',
    league: 'Club Friendlies • La Liga',
    homeTeam: 'Birmingham City',
    awayTeam: 'FC Barcelona',
    timeStr: '18:00',
    offsetDays: 2,
    market: 'FC Barcelona to Win',
    marketCode: 'BAR Win',
    confidence: 94,
    suggestedOdds: '1.30 - 1.40',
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
      'Barcelona is touring the UK and starts with a full-strength first-half squad.',
      'Birmingham City is currently playing in League One and faces a significant gap in depth.',
      'Barcelona has won all their previous friendly matches against English lower division sides.'
    ]
  },
  {
    id: 'dat_sa1',
    league: 'Club Friendlies • Serie A',
    homeTeam: 'Cannes',
    awayTeam: 'AS Roma',
    timeStr: '17:00',
    offsetDays: 2,
    market: 'AS Roma Draw No Bet',
    marketCode: 'ROM DNB',
    confidence: 92,
    suggestedOdds: '1.25 - 1.35',
    consensusRatio: '5/5',
    consensusCount: 5,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 90 },
      { name: 'Predictz.com', agree: true, confidence: 92 },
      { name: 'GameGod Poisson', agree: true, confidence: 94 },
      { name: 'BetBetter AI', agree: true, confidence: 90 },
      { name: 'Our Ensemble Model', agree: true, confidence: 92 }
    ],
    historicalNotes: [
      'AS Roma is testing a defensive block under their new coaching staff.',
      'Cannes plays in the lower tiers of French football and struggled to score in recent matches.',
      'Roma\'s defensive organization is heavily favored to prevent Cannes from leading.'
    ]
  },
  {
    id: 'dat_l1',
    league: 'Club Friendlies • Ligue 1',
    homeTeam: 'Sturm Graz',
    awayTeam: 'Paris Saint-Germain',
    timeStr: '19:30',
    offsetDays: 2,
    market: 'Paris Saint-Germain to Win',
    marketCode: 'PSG Win',
    confidence: 93,
    suggestedOdds: '1.35 - 1.45',
    consensusRatio: '4/5',
    consensusCount: 4,
    dateCategory: 'dayAfter',
    riskLevel: 'Safe',
    sources: [
      { name: 'Forebet.com', agree: true, confidence: 91 },
      { name: 'Predictz.com', agree: true, confidence: 93 },
      { name: 'GameGod Poisson', agree: true, confidence: 95 },
      { name: 'BetBetter AI', agree: false, confidence: 77 },
      { name: 'Our Ensemble Model', agree: true, confidence: 93 }
    ],
    historicalNotes: [
      'PSG is integrating their star signings during this European tour.',
      'Sturm Graz is in the middle of their local league preparations and may rotate heavily.',
      'PSG\'s squad value is more than ten times that of Sturm Graz.'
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
      let kickoffTimeStr: string;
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
    league: 'Major League Soccer',
    match: 'Inter Miami CF vs Toronto FC',
    market: 'Over 2.5 Goals',
    prediction: 'O2.5',
    result: 'Won',
    odds: 1.72
  },
  {
    id: 'l2',
    date: getOffsetDateString(1),
    league: 'World Cup • Semifinal',
    match: 'France vs Spain',
    market: 'France Draw No Bet',
    prediction: 'FRA DNB',
    result: 'Won',
    odds: 1.35
  },
  {
    id: 'l3',
    date: getOffsetDateString(1),
    league: 'Major League Soccer',
    match: 'Los Angeles FC vs Real Salt Lake',
    market: 'Los Angeles FC to Win',
    prediction: 'LAF Win',
    result: 'Won',
    odds: 1.55
  },
  {
    id: 'l4',
    date: getOffsetDateString(2),
    league: 'World Cup • Semifinal',
    match: 'Brazil vs Germany',
    market: 'Over 1.5 Goals',
    prediction: 'O1.5',
    result: 'Won',
    odds: 1.40
  },
  {
    id: 'l5',
    date: getOffsetDateString(2),
    league: 'World Cup • Quarterfinal',
    match: 'Uruguay vs Argentina',
    market: 'Argentina to Win',
    prediction: 'ARG Win',
    result: 'Lost',
    odds: 1.85,
    lossReason: {
      whatHappened: 'Argentina conceded a late penalty in the 94th minute of regular time, resulting in a 1-1 draw. Argentina dominated possession with 64% and had 7 shots on target but failed to secure the win in 90 minutes.',
      modelReflection: 'The model underestimated Uruguay\'s low-block counter-attacking resilience in the final 10 minutes and the late-game variance of penalty calls in high-stakes knockout matches.',
      whatLearned: 'For knockout fixtures between highly balanced defensive sides, apply a discount factor to straight win markets and favor Draw No Bet or Double Chance predictions.'
    }
  },
  {
    id: 'l6',
    date: getOffsetDateString(2),
    league: 'Major League Soccer',
    match: 'Seattle Sounders vs Portland Timbers',
    market: 'Over 2.5 Goals',
    prediction: 'O2.5',
    result: 'Won',
    odds: 1.60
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
