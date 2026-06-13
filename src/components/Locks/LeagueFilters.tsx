import React from 'react';

interface LeagueFiltersProps {
  selectedLeague: string;
  onSelectLeague: (league: string) => void;
}

const leagues = [
  'All Leagues',
  'World Cup',
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'Ligue 1',
  'Champions League'
];

export const LeagueFilters: React.FC<LeagueFiltersProps> = ({
  selectedLeague,
  onSelectLeague
}) => {
  return (
    <div className="filters-container">
      {leagues.map((league) => (
        <button
          key={league}
          className={`filter-chip ${selectedLeague === league ? 'active' : ''}`}
          onClick={() => onSelectLeague(league)}
        >
          {league}
        </button>
      ))}
    </div>
  );
};
