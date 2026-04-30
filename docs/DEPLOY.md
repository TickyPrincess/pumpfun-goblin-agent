# Deploy Guide

## 1) Vercel

```bash
npm install
npm run build
vercel --prod
```

Set environment variables in Vercel dashboard:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `MOCK_MODE` (`true` for smoke testing)

## 2) Docker

```bash
docker build -t pumpfun-goblin-agent .
docker run --env-file .env -p 8787:8787 pumpfun-goblin-agent
```

## 3) Railway / Render

- Use Dockerfile
- Set the same environment variables
- Expose `PORT`

## Notes

- Websocket long-running processes are better on Railway/Render/Fly than serverless.
- Vercel is fine for API/testing mode.
