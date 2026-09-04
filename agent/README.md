# SureStake Custom Antigravity Agent: Fixture Fetcher

This directory contains the Python script and configuration files to build and run a custom autonomous agent powered by Google Antigravity. The agent uses a custom tool (`get_fixtures`) to fetch and summarize upcoming sports matches.

This module is designed to integrate into the prediction engine pipeline for the SureStake app.

## Verified pipeline

`surestake_pipeline.py` is the production-safe ingestion and ledger path. It:

- fetches fixtures and final scores from football-data.org v4 using `FOOTBALL_DATA_API_KEY`;
- accepts predictions only from explicitly configured JSON feeds;
- reconciles source picks to official fixtures by normalized teams and kickoff time;
- requires the internal model plus at least two independent external source votes and a 92% probability floor;
- rejects observations recorded at or after kickoff;
- publishes qualifying picks to an insert-only SQLite ledger;
- settles supported markets from official full-time scores; and
- exports `public/predictions.json` for the React app.

Run it from the repository root:

```powershell
python -m agent.surestake_pipeline --feeds agent/provider-a.json agent/provider-b.json agent/provider-c.json
```

Each feed follows `agent/feeds.example.json`. A provider name must identify a genuinely
independent data source. Repeating the same source does not increase consensus. Supported
markets are `O1.5`, `1X`, `X2`, and `BTTS_YES`.

If the API or feeds are unavailable, the pipeline publishes no picks. It never substitutes
mock fixtures or made-up probabilities. Set `VITE_ENABLE_DEMO_DATA=true` only for local UI
demonstrations; demo data is visibly isolated from production behavior.

### Internal-model shadow run

The first internal model is a transparent, competition-aware Poisson baseline. It refuses
to score teams without adequate history and uses chronological walk-forward backtesting to
prevent a match from training its own prediction.

```powershell
python -m agent.surestake_pipeline --train-internal --competitions PL,PD,BL1,SA,FL1,DED,PPL
```

Backtest diagnostics are written to `data/model-report.json`; unpublished model votes are
written to `public/model-shadow.json`. Shadow votes never qualify as verified picks by
themselves. Two independent external feeds must still agree on the same market.

## Project Structure

- `fetch_fixtures_agent.py`: The core script implementing the custom tool and the Antigravity agent.
- `requirements.txt`: Python package dependencies.
- `.env.example`: Template for environment variables.

---

## Setup Instructions

### Prerequisites

Make sure you have `uv` (recommended) or `python` (version 3.10+) installed.

### Installation

Install the required Python packages using `uv` or `pip`:

**Using `uv` (Fastest):**
```bash
uv pip install -r requirements.txt
```

**Using standard `pip`:**
```bash
pip install -r requirements.txt
```

*Note: The `google-antigravity` package installs a platform-specific runtime binary compiled on your machine/system.*

---

## Configuration

1. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and set your credentials:
   - **`GEMINI_API_KEY`**: (Required) Your Google Gemini API Key.
   - **`FOOTBALL_DATA_API_KEY`**: (Optional) Your Football-Data.org API Token. If this is omitted or invalid, the tool will automatically fall back to serving high-quality mock matches (World Cup 2026, Premier League, La Liga, etc.) defined in the agent code.

---

## Running the Agent

You can run the agent from the root of the project or from this directory. 

### 1. Run with default query
Ask the agent about Premier League fixtures:
```bash
uv run python agent/fetch_fixtures_agent.py
```

### 2. Run with custom queries
Provide a custom prompt in the command arguments:
```bash
uv run python agent/fetch_fixtures_agent.py "What are the matches scheduled for the FIFA World Cup?"
```
or:
```bash
uv run python agent/fetch_fixtures_agent.py "Show me La Liga matches coming up"
```

The agent will automatically parse the intent, invoke the `get_fixtures` tool, process the response, and generate a user-friendly answer.
