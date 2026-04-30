# 👹 PumpFun Goblin Agent

AI-powered **memecoin scout** for Pump.fun launches.
It watches fresh tokens, scores momentum vs risk, and sends clean trading signals to Telegram.

> ⚠️ High-risk domain. This project is for research/education. Not financial advice.

---

## What it does

- Listens to **new token launches** (real PumpPortal websocket or mock mode)
- Pulls market snapshots from **DexScreener**
- Calculates a **Goblin Score (0-100)**
- Uses AI to generate short human-readable signal summaries
- Sends alerts to **Telegram** when score is high
- Exposes a small REST API for dashboarding / integrations

---

## Stack

- **Node.js 20+**
- **TypeScript**
- **Fastify** (API)
- **WebSocket** (`ws`)
- **Zod** (env validation)
- **Vitest** (tests)

---

## Quick start

```bash
git clone https://github.com/cyber-dev0x/pumpfun-goblin-agent.git
cd pumpfun-goblin-agent
cp .env.example .env
npm install
npm run dev
```

API starts on `http://localhost:8787`.

---

## Environment

Copy `.env.example` to `.env` and set:

- `OPENAI_API_KEY` (optional, enables AI summaries)
- `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (optional, enables alerts)
- `MOCK_MODE=true` for local testing without live feed

For live stream mode:

```env
MOCK_MODE=false
```

---

## API

### Health

```http
GET /health
```

### List signals

```http
GET /api/signals?limit=20
```

### Latest signal

```http
GET /api/signals/latest
```

### Manual analyze

```http
POST /api/analyze
Content-Type: application/json

{
  "tokenAddress": "So11111111111111111111111111111111111111112",
  "symbol": "TEST",
  "name": "Test Token"
}
```

---

## Project structure

```text
src/
  ai/                # AI summarization layer
  collectors/        # data feeds (PumpPortal / mock / DexScreener)
  config/            # env parsing + validation
  engine/            # scoring + signal orchestration
  notifiers/         # Telegram sender
  server/            # Fastify routes
  storage/           # in-memory signal store
  types/             # shared TS models
  prompts/           # system prompt for AI

tests/               # unit tests
docs/                # extra docs
.github/workflows/   # CI
```

---

## Run tests

```bash
npm test
```

---

## Deployment

### Vercel (quick)

```bash
vercel --prod
```

### Docker

```bash
docker build -t pumpfun-goblin-agent .
docker run --env-file .env -p 8787:8787 pumpfun-goblin-agent
```

More in [`docs/DEPLOY.md`](docs/DEPLOY.md).

---

## Safety notes

- Never trade with funds you cannot afford to lose.
- Add your own wallet/rug checks before live execution.
- This repo does **not** execute trades by default.

---

## License

MIT
