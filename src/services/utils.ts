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
