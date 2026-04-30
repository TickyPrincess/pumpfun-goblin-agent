# Architecture

## Flow

1. Launch feed emits token launch (`PumpPortalFeed` or `MockLaunchFeed`)
2. `SignalEngine` fetches token market snapshot (`DexScreenerClient`)
3. `riskRules` computes raw momentum/risk scores
4. `GoblinBrain` optionally enriches summary via OpenAI
5. Signal stored in `SignalStore`
6. If score passes threshold, `TelegramNotifier` sends an alert
7. API serves current signals

## Why in-memory store

- Fast and simple for MVP
- Good for demos and early experiments
- Can be swapped with Redis/Postgres later

## Suggested production upgrades

- Add durable storage (Postgres + migrations)
- Add queue (BullMQ / Redis streams)
- Add dedicated risk checks (holder concentration, mint/freeze authority checks)
- Add auth on API endpoints
- Add rate limiting and observability dashboards
