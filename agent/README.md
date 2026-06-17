# SureStake Custom Antigravity Agent: Fixture Fetcher

This directory contains the Python script and configuration files to build and run a custom autonomous agent powered by Google Antigravity. The agent uses a custom tool (`get_fixtures`) to fetch and summarize upcoming sports matches.

This module is designed to integrate into the prediction engine pipeline for the SureStake app.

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
