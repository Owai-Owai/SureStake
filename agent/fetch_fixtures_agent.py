import os
import sys
import json
import asyncio
from datetime import datetime, timedelta
import requests


try:
    # pyrefly: ignore [missing-import]
    from dotenv import load_dotenv
    # pyrefly: ignore [missing-import]
    from google.antigravity import Agent, LocalAgentConfig, CapabilitiesConfig
except ImportError:
    print(
        "Missing dependencies. Run: python -m pip install -r agent/requirements.txt",
        file=sys.stderr,
    )
    raise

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
    "ELC": "Championship (England)",
    "PRE": "Pre-Season Club Friendlies"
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
    "championship": "ELC",
    "preseason": "PRE", "pre-season": "PRE", "friendly": "PRE", "friendlies": "PRE", "club friendlies": "PRE"
}

# Rich mock fixture data matching World Cup 2026 and core European leagues
MOCK_FIXTURES = {
    "WC": [
        {"homeTeam": "South Africa", "awayTeam": "Canada", "date": "2026-06-28 19:00", "status": "SCHEDULED"},
        {"homeTeam": "United States", "awayTeam": "Bosnia and Herzegovina", "date": "2026-06-28 23:00", "status": "SCHEDULED"},
        {"homeTeam": "Brazil", "awayTeam": "Japan", "date": "2026-06-29 17:00", "status": "SCHEDULED"},
        {"homeTeam": "Germany", "awayTeam": "Paraguay", "date": "2026-06-29 20:30", "status": "SCHEDULED"},
        {"homeTeam": "Netherlands", "awayTeam": "Morocco", "date": "2026-06-29 23:00", "status": "SCHEDULED"},
        {"homeTeam": "England", "awayTeam": "DR Congo", "date": "2026-06-30 01:00", "status": "SCHEDULED"},
        {"homeTeam": "Ivory Coast", "awayTeam": "Norway", "date": "2026-06-30 20:00", "status": "SCHEDULED"},
        {"homeTeam": "France", "awayTeam": "Sweden", "date": "2026-06-30 23:00", "status": "SCHEDULED"},
        {"homeTeam": "Mexico", "awayTeam": "Ecuador", "date": "2026-06-30 02:00", "status": "SCHEDULED"},
        {"homeTeam": "Belgium", "awayTeam": "Senegal", "date": "2026-06-30 04:00", "status": "SCHEDULED"}
    ],
    "PL": [
        {"homeTeam": "Manchester United", "awayTeam": "Wrexham", "date": "2026-07-18 16:00", "status": "SCHEDULED"},
        {"homeTeam": "Dundee", "awayTeam": "Everton", "date": "2026-07-18 14:00", "status": "SCHEDULED"},
        {"homeTeam": "Walsall", "awayTeam": "Aston Villa", "date": "2026-07-19 18:30", "status": "SCHEDULED"},
        {"homeTeam": "Nottingham Forest", "awayTeam": "Blackburn Rovers", "date": "2026-07-19 19:00", "status": "SCHEDULED"},
        {"homeTeam": "Porto", "awayTeam": "Aston Villa", "date": "2026-07-20 19:00", "status": "SCHEDULED"}
    ],
    "PD": [
        {"homeTeam": "Real Madrid", "awayTeam": "AC Milan", "date": "2026-07-18 20:00", "status": "SCHEDULED"},
        {"homeTeam": "Birmingham City", "awayTeam": "FC Barcelona", "date": "2026-07-20 18:00", "status": "SCHEDULED"}
    ],
    "BL1": [
        {"homeTeam": "Bayern Munich", "awayTeam": "Rottach-Egern", "date": "2026-07-19 15:00", "status": "SCHEDULED"}
    ],
    "PRE": [
        {"homeTeam": "Manchester United", "awayTeam": "Wrexham", "date": "2026-07-18 16:00", "status": "SCHEDULED"},
        {"homeTeam": "Dundee", "awayTeam": "Everton", "date": "2026-07-18 14:00", "status": "SCHEDULED"},
        {"homeTeam": "Real Madrid", "awayTeam": "AC Milan", "date": "2026-07-18 20:00", "status": "SCHEDULED"},
        {"homeTeam": "Walsall", "awayTeam": "Aston Villa", "date": "2026-07-19 18:30", "status": "SCHEDULED"},
        {"homeTeam": "Bayern Munich", "awayTeam": "Rottach-Egern", "date": "2026-07-19 15:00", "status": "SCHEDULED"},
        {"homeTeam": "Nottingham Forest", "awayTeam": "Blackburn Rovers", "date": "2026-07-19 19:00", "status": "SCHEDULED"},
        {"homeTeam": "Porto", "awayTeam": "Aston Villa", "date": "2026-07-20 19:00", "status": "SCHEDULED"},
        {"homeTeam": "Birmingham City", "awayTeam": "FC Barcelona", "date": "2026-07-20 18:00", "status": "SCHEDULED"},
        {"homeTeam": "Cannes", "awayTeam": "AS Roma", "date": "2026-07-20 17:00", "status": "SCHEDULED"},
        {"homeTeam": "Sturm Graz", "awayTeam": "Paris Saint-Germain", "date": "2026-07-20 19:30", "status": "SCHEDULED"}
    ]
}

def get_fixtures(league: str) -> str:
    """Fetch upcoming match fixtures for a specific league.
    
    Args:
        league: The name or abbreviation of the league (e.g., 'Premier League', 'EPL', 'La Liga', 'PD', 'World Cup', 'WC', 'MLS', 'Major League Soccer').
        
    Returns:
        A formatted string listing the upcoming fixtures.
    """
    # Normalize input
    league_normalized = str(league).strip().lower()
    
    # Try to find direct code match (e.g., "PL", "PD", "WC", "MLS" passed in)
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
                
    # Unknown input must not silently broaden to every competition.
    if not code:
        supported = ", ".join(sorted(LEAGUE_CODES))
        return f"Unsupported league '{league}'. Supported codes: {supported}."
        
    league_name = LEAGUE_CODES.get(code, code)
    
    # Attempt live API fetch from FotMob
    live_matches = []
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json"
    }

    start_date = datetime.now().astimezone()
    errors = []
    
    # Loop over today and the next 7 days
    for i in range(8):
        current_date = start_date + timedelta(days=i)
        date_str = current_date.strftime("%Y%m%d")
        url = f"https://api.fotmob.com/matches?date={date_str}"
        try:
            response = requests.get(url, headers=headers, timeout=5)
            response.raise_for_status()
            payload = response.json()
            for league_block in payload.get("leagues", []):
                lg_name = league_block.get("name", "")
                lg_code = league_block.get("ccode", "")
                for match in league_block.get("matches", []):
                    home = match.get("home", {})
                    away = match.get("away", {})
                    home_name = home.get("name")
                    away_name = away.get("name")
                    status = match.get("status", {})
                    utc_time = status.get("utcTime")
                    if home_name and away_name and utc_time:
                        live_matches.append({
                            "homeTeam": home_name,
                            "awayTeam": away_name,
                            "dateTime": utc_time,
                            "league": lg_name,
                            "leagueCode": lg_code,
                        })
        except Exception as e:
            errors.append(f"{date_str}: {e}")
            
    if live_matches:
        # Filter matches by the requested league code or name
        filtered_matches = []
        for m in live_matches:
            match_league = m["league"].lower()
            match_league_code = m["leagueCode"].lower()
            
            # If the user queried a specific league
            if code == "PRE":
                # Returns everything
                filtered_matches.append(m)
            elif code == "WC" and ("world cup" in match_league or "wc" in match_league_code):
                filtered_matches.append(m)
            elif code == "PL" and ("premier league" in match_league or "wrexham" in m["homeTeam"].lower() or "wrexham" in m["awayTeam"].lower() or "everton" in m["homeTeam"].lower() or "everton" in m["awayTeam"].lower() or "aston villa" in m["homeTeam"].lower() or "aston villa" in m["awayTeam"].lower()):
                # Include PL pre-season teams
                filtered_matches.append(m)
            elif code == "PD" and ("la liga" in match_league or "barcelona" in m["homeTeam"].lower() or "barcelona" in m["awayTeam"].lower() or "real madrid" in m["homeTeam"].lower() or "real madrid" in m["awayTeam"].lower()):
                filtered_matches.append(m)
            elif code == "BL1" and ("bundesliga" in match_league or "bayern" in m["homeTeam"].lower() or "bayern" in m["awayTeam"].lower()):
                filtered_matches.append(m)
            elif code == "SA" and ("serie a" in match_league or "roma" in m["homeTeam"].lower() or "roma" in m["awayTeam"].lower()):
                filtered_matches.append(m)
            elif code.lower() in match_league or league_normalized in match_league:
                filtered_matches.append(m)
                
        # If we have matches after filtering, print them
        if filtered_matches:
            result_lines = [f"Upcoming fixtures for {league_name} (Live FotMob API):"]
            # Deduplicate just in case
            seen_matches = set()
            for m in filtered_matches:
                match_str = f"{m['homeTeam']} vs {m['awayTeam']} (Kick-off: {m['dateTime']})"
                if match_str not in seen_matches:
                    seen_matches.add(match_str)
                    result_lines.append(f"- {match_str} [League: {m['league']}]")
            return "\n".join(result_lines)
            
    # Test fixtures are available only through an explicit development switch.
    if os.getenv("SURESTAKE_ENABLE_DEMO_FIXTURES") == "true":
        mock_list = MOCK_FIXTURES.get(code, [])
        result_lines = [f"DEMO ONLY — fixtures for {league_name}:"]
        for m in mock_list:
            result_lines.append(f"- {m['homeTeam']} vs {m['awayTeam']} (Stored demo date: {m['date']} UTC)")
        return "\n".join(result_lines)

    detail = f" Last error: {errors[-1]}" if errors else ""
    return (
        f"Live fixtures are unavailable for {league_name}. "
        "No mock fixtures were substituted." + detail
    )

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
