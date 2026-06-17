import os
import sys
import json
import asyncio
from datetime import datetime
import requests

import subprocess
import sys

def install_dependencies():
    print("Required dependencies not found. Installing...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-dotenv", "google-antigravity", "requests"])
    print("Dependencies installed successfully.\n")


try:
    # pyrefly: ignore [missing-import]
    from dotenv import load_dotenv
    # pyrefly: ignore [missing-import]
    from google.antigravity import Agent, LocalAgentConfig, CapabilitiesConfig
except ImportError:
    install_dependencies()
    # pyrefly: ignore [missing-import]
    from dotenv import load_dotenv
    # pyrefly: ignore [missing-import]
    from google.antigravity import Agent, LocalAgentConfig, CapabilitiesConfig

# Load environment variables from current directory or parent directory
load_dotenv()
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '.env'))

# Supported leagues and their codes
LEAGUE_CODES = {
    "PL": "Premier League (England)",
    "PD": "La Liga (Spain)",
    "BL1": "Bundesliga (Germany)",
    "SA": "Serie A (Italy)",
    "FL1": "Ligue 1 (France)",
    "CL": "UEFA Champions League",
    "WC": "FIFA World Cup",
    "DED": "Eredivisie (Netherlands)",
    "PPL": "Primeira Liga (Portugal)",
    "ELC": "Championship (England)"
}

# Mapping common names and aliases to their standard codes
NAME_TO_CODE = {
    "premier league": "PL", "epl": "PL", "english premier league": "PL", "england": "PL", "english": "PL",
    "la liga": "PD", "laliga": "PD", "primera division": "PD", "spain": "PD", "spanish": "PD",
    "bundesliga": "BL1", "germany": "BL1", "german": "BL1",
    "serie a": "SA", "italy": "SA", "italian": "SA",
    "ligue 1": "FL1", "ligue1": "FL1", "france": "FL1", "french": "FL1",
    "champions league": "CL", "ucl": "CL", "uefa champions league": "CL",
    "world cup": "WC", "fifa world cup": "WC", "wc": "WC",
    "eredivisie": "DED", "netherlands": "DED", "dutch": "DED",
    "primeira liga": "PPL", "portugal": "PPL", "portuguese": "PPL",
    "championship": "ELC"
}

# Rich mock fixture data matching World Cup 2026 and core European leagues
MOCK_FIXTURES = {
    "WC": [
        {"homeTeam": "England", "awayTeam": "Croatia", "date": "2026-06-17 23:00", "status": "SCHEDULED"},
        {"homeTeam": "Portugal", "awayTeam": "DR Congo", "date": "2026-06-17 20:00", "status": "SCHEDULED"},
        {"homeTeam": "Ghana", "awayTeam": "Panama", "date": "2026-06-17 18:00", "status": "SCHEDULED"},
        {"homeTeam": "Uzbekistan", "awayTeam": "Colombia", "date": "2026-06-17 21:00", "status": "SCHEDULED"},
        {"homeTeam": "Czechia", "awayTeam": "South Africa", "date": "2026-06-18 02:00", "status": "SCHEDULED"},
        {"homeTeam": "Switzerland", "awayTeam": "Bosnia and Herzegovina", "date": "2026-06-18 05:00", "status": "SCHEDULED"},
        {"homeTeam": "Canada", "awayTeam": "Qatar", "date": "2026-06-18 18:00", "status": "SCHEDULED"},
        {"homeTeam": "Mexico", "awayTeam": "South Korea", "date": "2026-06-18 21:00", "status": "SCHEDULED"},
        {"homeTeam": "USA", "awayTeam": "Australia", "date": "2026-06-22 00:00", "status": "SCHEDULED"},
        {"homeTeam": "Scotland", "awayTeam": "Morocco", "date": "2026-06-22 03:00", "status": "SCHEDULED"},
        {"homeTeam": "Brazil", "awayTeam": "Haiti", "date": "2026-06-22 17:00", "status": "SCHEDULED"},
        {"homeTeam": "Turkey", "awayTeam": "Paraguay", "date": "2026-06-22 20:00", "status": "SCHEDULED"}
    ],
    "PL": [
        {"homeTeam": "Arsenal", "awayTeam": "Chelsea", "date": "2026-06-20 12:30", "status": "SCHEDULED"},
        {"homeTeam": "Manchester City", "awayTeam": "Manchester United", "date": "2026-06-20 15:00", "status": "SCHEDULED"},
        {"homeTeam": "Liverpool", "awayTeam": "Everton", "date": "2026-06-20 17:30", "status": "SCHEDULED"},
        {"homeTeam": "Tottenham Hotspur", "awayTeam": "West Ham United", "date": "2026-06-21 14:00", "status": "SCHEDULED"},
        {"homeTeam": "Newcastle United", "awayTeam": "Aston Villa", "date": "2026-06-21 16:30", "status": "SCHEDULED"}
    ],
    "PD": [
        {"homeTeam": "Real Madrid", "awayTeam": "Barcelona", "date": "2026-06-20 20:00", "status": "SCHEDULED"},
        {"homeTeam": "Atletico Madrid", "awayTeam": "Sevilla", "date": "2026-06-20 17:30", "status": "SCHEDULED"},
        {"homeTeam": "Real Sociedad", "awayTeam": "Athletic Club", "date": "2026-06-21 15:00", "status": "SCHEDULED"},
        {"homeTeam": "Real Betis", "awayTeam": "Valencia", "date": "2026-06-21 17:30", "status": "SCHEDULED"},
        {"homeTeam": "Villarreal", "awayTeam": "Osasuna", "date": "2026-06-21 20:00", "status": "SCHEDULED"}
    ],
    "BL1": [
        {"homeTeam": "Bayern Munich", "awayTeam": "Borussia Dortmund", "date": "2026-06-20 14:30", "status": "SCHEDULED"},
        {"homeTeam": "Bayer Leverkusen", "awayTeam": "RB Leipzig", "date": "2026-06-20 17:30", "status": "SCHEDULED"},
        {"homeTeam": "Eintracht Frankfurt", "awayTeam": "VfB Stuttgart", "date": "2026-06-21 13:30", "status": "SCHEDULED"},
        {"homeTeam": "Borussia Mönchengladbach", "awayTeam": "Werder Bremen", "date": "2026-06-21 16:00", "status": "SCHEDULED"}
    ]
}

def get_fixtures(league: str) -> str:
    """Fetch upcoming match fixtures for a specific league.
    
    Args:
        league: The name or abbreviation of the league (e.g., 'Premier League', 'EPL', 'La Liga', 'PD', 'World Cup', 'WC').
        
    Returns:
        A formatted string listing the upcoming fixtures.
    """
    # Normalize input
    league_normalized = str(league).strip().lower()
    
    # Try to find direct code match (e.g., "PL", "PD" passed in)
    code = None
    for c in LEAGUE_CODES:
        if league_normalized == c.lower():
            code = c
            break
            
    # If not found directly, map from name
    if not code:
        for name, c in NAME_TO_CODE.items():
            if name in league_normalized:
                code = c
                break
                
    # If still not found, default to PL
    if not code:
        code = "PL"
        
    league_name = LEAGUE_CODES.get(code, code)
    api_key = os.getenv("FOOTBALL_DATA_API_KEY")
    
    # Attempt live API fetch if token is provided
    if api_key and api_key != "your_football_data_api_token_here":
        try:
            url = f"https://api.football-data.org/v4/competitions/{code}/matches"
            headers = {"X-Auth-Token": api_key}
            response = requests.get(url, headers=headers, timeout=10)
            if response.status_code == 200:
                data = response.json()
                matches = data.get("matches", [])
                
                # Filter scheduled/upcoming matches
                upcoming = [m for m in matches if m.get("status") in ("SCHEDULED", "TIMED")]
                if not upcoming:
                    # Fallback to last few matches or show all if none are scheduled
                    upcoming = matches[:15]
                    
                if upcoming:
                    result_lines = [f"Upcoming fixtures for {league_name} (Live Data):"]
                    for m in upcoming[:10]: # Limit to 10 for agent context efficiency
                        home = m["homeTeam"]["name"]
                        away = m["awayTeam"]["name"]
                        date_str = m["utcDate"]
                        # Format UTC date beautifully
                        try:
                            dt = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
                            formatted_date = dt.strftime("%Y-%m-%d %H:%M UTC")
                        except Exception:
                            formatted_date = date_str
                        result_lines.append(f"- {home} vs {away} (Kick-off: {formatted_date})")
                    return "\n".join(result_lines)
            else:
                print(f"[Warning] API returned status code {response.status_code}. Falling back to mock data.", file=sys.stderr)
        except Exception as e:
            print(f"[Warning] API request failed with error: {e}. Falling back to mock data.", file=sys.stderr)
            
    # Mock data fallback (runs if API key is missing, invalid, or network fails)
    mock_list = MOCK_FIXTURES.get(code)
    if not mock_list:
        # Generic mock if league is not explicitly in the pre-defined dictionary
        mock_list = [
            {"homeTeam": f"{league_name} Team A", "awayTeam": f"{league_name} Team B", "date": "2026-06-20 15:00", "status": "SCHEDULED"},
            {"homeTeam": f"{league_name} Team C", "awayTeam": f"{league_name} Team D", "date": "2026-06-21 16:00", "status": "SCHEDULED"}
        ]
        
    result_lines = [f"Upcoming fixtures for {league_name} (Mock Data Fallback):"]
    for m in mock_list:
        result_lines.append(f"- {m['homeTeam']} vs {m['awayTeam']} (Kick-off: {m['date']} UTC)")
        
    return "\n".join(result_lines)

async def main():
    # Load API Key from environment
    gemini_key = os.getenv("GEMINI_API_KEY")
    if not gemini_key:
        print("Error: GEMINI_API_KEY environment variable is not set.", file=sys.stderr)
        print("Please set it in your environment or in the .env file.", file=sys.stderr)
        print("Example: export GEMINI_API_KEY='your-api-key'", file=sys.stderr)
        return

    # Check if a custom query was passed via command line
    query = "What are the fixtures for the Premier League this weekend?"
    if len(sys.argv) > 1:
        query = " ".join(sys.argv[1:])

    print("Initializing Custom Antigravity Agent...")
    config = LocalAgentConfig(
        tools=[get_fixtures],
        capabilities=CapabilitiesConfig(enabled_tools=[])
    )
    
    try:
        async with Agent(config) as agent:
            print(f"\nUser Query: '{query}'")
            print("Agent is running. Calling custom tools...")
            response = await agent.chat(query)
            print("\n--- Agent Response ---")
            print(await response.text())
            print("----------------------")
    except Exception as e:
        print(f"Error running agent: {e}", file=sys.stderr)

if __name__ == "__main__":
    asyncio.run(main())
