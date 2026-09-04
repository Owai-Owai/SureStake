import type { MatchPrediction } from './mockData';

/**
 * Formats and copies the selected prediction text to the user's system clipboard.
 */
export async function copyPredictionText(match: MatchPrediction): Promise<boolean> {
  const formattedText = `SureStake Lock: ${match.homeTeam} vs ${match.awayTeam} - ${match.market} (${match.confidence}% Confidence, Suggested Min Odds: ${match.suggestedOdds.split(' - ')[0]})`;
  
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(formattedText);
      return true;
    } else {
      // Fallback for older browsers or non-secure contexts
      const textArea = document.createElement('textarea');
      textArea.value = formattedText;
      textArea.style.position = 'fixed'; // Avoid scrolling
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (err) {
    console.error('Clipboard copy failed:', err);
    return false;
  }
}

/**
 * Gets the external bookmaker link.
 */
export function getBookmakerLink(bookmaker: string): string {
  switch (bookmaker.toLowerCase()) {
    case 'sportybet':
      return 'https://www.sportybet.com/';
    case 'bet9ja':
      return 'https://web.bet9ja.com/';
    case 'betking':
      return 'https://www.betking.com/';
    case 'msport':
      return 'https://www.msport.com/';
    default:
      return 'https://www.sportybet.com/';
  }
}

/**
 * Returns formatted calendar labels for Today, Tomorrow, and Day After Tomorrow.
 */
export function getCalendarLabels() {
  const today = new Date();
  
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  
  const dayAfter = new Date(today);
  dayAfter.setDate(today.getDate() + 2);
  
  const formatDate = (d: Date) => {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  const formatDayOfWeekAndDate = (d: Date) => {
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  
  return {
    today: `Today (${formatDate(today)})`,
    tomorrow: `Tomorrow (${formatDate(tomorrow)})`,
    dayAfter: formatDayOfWeekAndDate(dayAfter)
  };
}

/**
 * Dynamically formats the kickoff time based on the active date category.
 * If kickoff time starts with 'Mon,' or contains a hardcoded day, it replaces it
 * with the correct weekday abbreviation for the day after tomorrow.
 */
export function formatKickoffTime(kickoffTime: string, dateCategory: 'today' | 'tomorrow' | 'dayAfter'): string {
  const today = new Date();
  
  const formatDate = (d: Date) => {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  let tzSuffix = ' WAT';
  try {
    const offset = today.getTimezoneOffset();
    if (offset === -120) tzSuffix = ' CAT';
    if (offset === -180) tzSuffix = ' EAT';
    if (offset === 0) tzSuffix = ' GMT';
  } catch {
    // Retain the WAT fallback when timezone information is unavailable.
  }
  
  if (dateCategory === 'today') {
    const dateStr = formatDate(today);
    return kickoffTime.replace('Today,', `Today, ${dateStr} •`) + tzSuffix;
  }
  
  if (dateCategory === 'tomorrow') {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dateStr = formatDate(tomorrow);
    return kickoffTime.replace('Tomorrow,', `Tomorrow, ${dateStr} •`) + tzSuffix;
  }
  
  if (dateCategory === 'dayAfter') {
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);
    const weekday = dayAfter.toLocaleDateString('en-US', { weekday: 'short' }); // e.g. "Fri"
    const dateStr = formatDate(dayAfter);
    
    const parts = kickoffTime.split(',');
    if (parts.length > 1) {
      return `${weekday}, ${dateStr} •${parts.slice(1).join(',')}` + tzSuffix;
    }
  }
  
  return kickoffTime + tzSuffix;
}


