# Product Requirements Document (PRD): Project Oracle (95% Trust Layer)

| **Document Status** | v3.0 (Integrated with external data sources) |
| :--- | :--- |
| **Core Promise** | 95% of suggested game predictions are correct. |
| **User Action** | View prediction → Copy → Bet manually on Sportybet, Bet9ja, Betking, Msport. |
| **Revenue Model** | Subscription (no wallets, no staking, no commissions). |

---

## 1. Executive Summary (Reframed with Market Reality)

**Old idea:** Build a betting app with wallets and cashouts.  
**New idea:** Build a **prediction verification engine** that sources, aggregates, and verifies high-confidence picks from multiple algorithmic sources (Forebet, Predictz, GameGod, Betora), then surfaces only the ones with a statistically verified 95% historical win rate.

**Why this works:** Punters currently waste 1–2 hours daily hopping between Forebet, Predictz, BetBetter, and their bookmaker apps. We collapse that workflow into one trusted dashboard.

> "We don't take your money. We aggregate winning predictions from the best algorithms + our own model. 95% of what we show wins."

---

## 2. Problem Statement (The User's Real Pain, Validated)

**User:** "I want to bet, but I lose 80% of my bets because I don't know which sources to trust."

**Current behavior (from research):**
1. Morning: Opens Forebet or Predictz, scans for "Banker of the Day."
2. Mid-day: Opens GameGod or BetBetter to cross-validate.
3. Pre-match: Opens Sportybet/Bet9ja to check actual odds.
4. Logs results manually in a spreadsheet.

**Pain points:**
- No single source of truth.
- Most sites claim "95% accuracy" but hide their losses.
- Users cannot verify past performance.

**Our solution:** A platform that aggregates predictions from **multiple proven sources + our own ensemble model**, then publishes a **live public ledger** showing exactly how many predictions won and lost yesterday, last week, and last month.

---

## 3. External Data Sources (The "Fetch" Layer)

We will not build predictions from scratch. We will **ingest, validate, and aggregate** from existing high-quality sources.

| Source | Type | What We Use | Why |
| :--- | :--- | :--- | :--- |
| **Forebet.com** | Mathematical algorithm | "High confidence" picks, Value Bet detection | Covers global leagues + niche competitions. Removes emotion from betting. |
| **Predictz.com** | Algorithm + form guides | "Banker of the Day" | Long-standing reputation (years of operation). Simple, trusted interface. |
| **GameGod** | AI + Poisson distribution | "Prime Safe Tips" (risk-averse picks) | Has explicit free + VIP tiers. Direct competitor reference. |
| **BetBetter** | AI prop bets | Over 1.5 goals, BTTS predictions | Free, no signup. Covers EPL, La Liga, Bundesliga. |
| **Betora** | Machine learning | Full prediction history with verified results | **Critical:** Betora explicitly calls out fake 95% claims and publishes transparent history. We will copy this trust mechanism exactly. |

**Fallback:** If external APIs are unavailable, we use our own trained ensemble model (XGBoost + Poisson regression) as a backup.

---

## 4. Core Metrics (What "95% Correct" Actually Means)

| Metric | Definition | Target |
| :--- | :--- | :--- |
| **Prediction Accuracy** | (Won predictions / Total predictions shown) over last 30 days | ≥ 95% |
| **Market Types** | Over 1.5 Goals / Double Chance / BTTS Yes | Only low-variance markets |
| **Consensus Threshold** | A prediction is shown only if ≥ 3 of 5 sources agree | Prevents outliers |
| **Minimum Odds** | The prediction must have implied odds ≥ 1.20 (for reference, not betting) | Configurable |

**Important distinction:** We do not predict "who wins." We predict **high-probability events** (e.g., "this match will have at least 2 goals" or "this team will not lose").

---

## 5. User Persona (The Trust Seeker, Validated)

**Name:** Chidi (Lagos / Nairobi / Accra)  
**Age:** 28  
**Bookmakers used:** Sportybet, Bet9ja, Betking, Msport  
**Current daily routine:** Forebet → Predictz → GameGod → Sportybet (90+ minutes)  
**Trust trigger:** He will trust an app that shows **yesterday's results publicly** before asking him to act on today's predictions.  
**Skepticism level:** High. He has been burned by Telegram tipsters and fake "95% accuracy" screenshots.

---

## 6. Product Features (MVP – No Wallets, No Staking)

### Feature 1: The Daily Prediction Board (Aggregated View)

A simple list of 5–15 matches per day. Each entry shows:

| Field | Example | Source |
| :--- | :--- | :--- |
| Match | Arsenal vs Chelsea | All sources |
| Consensus | 4/5 sources agree on Over 1.5 Goals | Forebet, Predictz, GameGod, BetBetter |
| Our Confidence | 95% | Ensemble calculation |
| Historical Note | "O1.5 hit in 19/20 of Arsenal's home games." | Internal database |
| Suggested Odds Range | 1.20 – 1.35 (reference only) | Scraped from Sportybet/Bet9ja |

**No stake button. No wallet. No "place bet" inside the app.**

### Feature 2: The Public Ledger (Trust Anchor – Copied from Betora)

**This is the most critical feature for combating fake 95% claims.**

| Timeframe | Wins | Total | Accuracy |
| :--- | :--- | :--- | :--- |
| Yesterday | 19 | 20 | 95% ✅ |
| Last 7 days | 132 | 140 | 94.3% |
| Last 30 days | 570 | 600 | 95.0% |

Each prediction is logged with:
- Match, date, market, prediction, result (Won/Lost).
- Users can click a lost prediction to see *why* (red card, penalty miss, weather, injury).
- **No deletions. No hiding losses.** The ledger is immutable.

### Feature 3: The "Copy to Bet9ja / Sportybet" Helper

Since users will manually bet on external apps, reduce friction:

- Tap any prediction → Text popup:  
  *"Arsenal vs Chelsea – Over 1.5 Goals – 95% confidence – Min odds 1.20"*
- Button 1: "Copy to Clipboard"
- Button 2: "Open Sportybet" (deep link – opens app, user pastes manually)

### Feature 4: Source Transparency (Builds Trust)

For power users / skeptics, show exactly where the prediction came from:

Prediction: Over 1.5 Goals (95% confidence)

Source breakdown:

Forebet: 92% (High confidence)

Predictz: 94% (Banker of the day)

GameGod: 96% (Prime safe tip)

BetBetter: 93% (AI prop)

Our model: 95% (Ensemble)

Consensus: 5/5 ✅


### Feature 5: Tomorrow's Early Locks (Pro Feature)

Free users see predictions 2 hours before kickoff.  
Subscribers ($9.99/month) see predictions 24 hours in advance (higher odds available on bookmakers).

---

## 7. Information Architecture (Simplified for Trust)

[HOME]
│
├── [TODAY'S PREDICTIONS] (Primary)
│ ├── Match 1 (95% | O1.5 | 4/5 sources) → Copy
│ ├── Match 2 (94% | DC 1X | 3/5 sources) → Copy
│ └── Match 3 (96% | BTTS Yes | 5/5 sources) → Copy
│
├── [THE LEDGER] (Trust – copied from Betora)
│ ├── Yesterday: 19/20 ✅
│ ├── Last 7 days: 132/140 ✅
│ ├── Last 30 days: 570/600 ✅
│ └── View all history (filter by date, league, market)
│
├── [SOURCE TRANSPARENCY]
│ └── "We aggregate from Forebet, Predictz, GameGod, BetBetter, + our own AI."
│
└── [ABOUT / HOW IT WORKS]
└── "We do not take bets. We predict. You bet elsewhere (Sportybet, Bet9ja, Betking, Msport)."


**No bottom tabs for wallets, deposits, or cashouts.**  
**No "Balance" display anywhere.**

---

## 8. How We Achieve 95% Accuracy (Technical Summary)

We do not guess. We filter and aggregate.

**Step 1: Data ingestion (every 4 hours)**
- Scrape or API-call Forebet, Predictz, GameGod, BetBetter.
- Fetch their high-confidence picks (filtering only O1.5, DC, BTTS markets).

**Step 2: Consensus filtering**
- A prediction is considered only if ≥ 3 of the 5 sources agree.
- If consensus is weak (<3 sources), discard.

**Step 3: Our ensemble validation**
- Run our own XGBoost + Poisson regression model on the same match.
- If our model confidence < 90%, discard (even if external sources agree).

**Step 4: Historical verification**
- Check if the same scenario (Team A home O1.5) has hit ≥ 90% in the last 20 games.
- If not, discard.

**Step 5: Threshold**
- Only surface predictions with final confidence ≥ 92%.
- This ensures that 95% of *shown* predictions win.

---

## 9. Trust-Building Mechanisms (Critical – Adapted from Betora)

| User Concern | Our Response |
| :--- | :--- |
| "How do I know you're not lying about 95%?" | Public ledger with timestamps. Every prediction logged before kickoff. No deletions. |
| "What if I lose?" | We show the loss publicly. We explain why (red card, injury, weather). We do not hide it. |
| "Why should I trust you over Twitter tipsters?" | Twitter tipsters delete losses. We cannot. Every prediction is permanent and auditable. |
| "Can I test you first?" | Yes. 7-day free trial with full history access. |
| "Are you just copying Forebet?" | No. We aggregate from 5 sources + our own AI. Consensus wins. |

---

## 10. Success Metrics (No Financial KPIs)

| Metric | Target | How to Measure |
| :--- | :--- | :--- |
| **30-day prediction accuracy** | ≥ 95% | Public ledger |
| **Daily active users (DAU)** | 10,000 (free + paid) | Analytics |
| **Copy-to-clipboard rate** | 70% of users copy ≥1 prediction/day | Event tracking |
| **Source consensus rate** | >80% of shown predictions have ≥4/5 sources agreeing | Internal metric |
| **User-reported wins (optional)** | Positive feedback on ≥80% of surveys | Feedback button |

---

## 11. Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **We miss the 95% target one week** | Public apology + refund for that month's subscribers. Radical transparency (copied from Betora's model). |
| **External sources (Forebet, etc.) block our scraper** | Use official APIs where available. Fallback to our own ensemble model. Diversify sources. |
| **Users confuse us with a betting site** | Every screen says: "Predictions only. Bet responsibly on Sportybet, Bet9ja, Betking, Msport." |
| **Red card ruins a "95%" prediction** | Happens. We log it. We adjust model to weigh red card probability. Show explanation in ledger. |
| **Fake 95% claims from competitors** | We differentiate by publishing live ledger + source transparency. Let the data speak. |

---

## 12. Revenue Model (Simple – No Commission)

| Tier | Price | Features |
| :--- | :--- | :--- |
| **Free** | $0 | Today's predictions (2 hours before kickoff), 7-day ledger |
| **Pro** | $9.99/month | Predictions 24 hours early, email alerts, CSV export, full ledger history |
| **Syndicate** | Custom | API access, custom confidence thresholds (e.g., "alert me at 92%") |

**No affiliate links. No "bet now" buttons. No commission from bookmakers.**  
Trust is the product. Money is the byproduct.

---

## 13. External Dependencies (Data Sources)

| Source | Type | Access Method | Cost | Reliability |
| :--- | :--- | :--- | :--- | :--- |
| Forebet | Algorithmic picks | Web scraping (with rate limiting) | Free | High |
| Predictz | Algorithmic picks | Web scraping | Free | High |
| GameGod | AI picks | Web scraping or API (if available) | Free tier available | Medium |
| BetBetter | AI props | Web scraping | Free | Medium |
| Betora | ML picks | Web scraping | Free | High (but smaller volume) |
| Sportybet/Bet9ja | Odds (reference only) | Web scraping | Free | High |

**Backup plan:** If any source becomes unavailable, remove it from consensus and rely on remaining 4 + our own model.

---

## 14. Open Questions for Iteration

| Question | Status |
| :--- | :--- |
| Should we allow users to *request* predictions for specific matches? | Under review |
| Should we show *expected value* (EV) instead of just win percentage? (e.g., "95% win rate at 1.25 odds = 18.75% EV") | Under review |
| Should we integrate directly with Sportybet/Bet9ja API (read-only) to verify real-time odds? | Requires legal review |
| Should we add a "community vote" feature where users can upvote/downvote predictions? | Under review (risk of manipulation) |

---

## 15. Final Statement

This product does one thing and does it perfectly:

> **It aggregates winning predictions from the best sources, verifies them with our own AI, and shows you which games to bet on. 95% of the time, it is correct.**

**No wallets. No staking. No "fund your account."**  
Just trust, data, source transparency, and a copy button.

**If this works, users will wake up, open the app, see 5/5 sources agreeing on Over 1.5 goals, copy the pick, go to Sportybet, win, and come back tomorrow.**

That is the loop.

---

**Next Steps:**
1. Build scrapers for Forebet, Predictz, GameGod, BetBetter, Betora.
2. Build the consensus engine (≥3 of 5 sources).
3. Build the public ledger (immutable, timestamped).
4. Launch MVP with 7-day free trial.