# API Reference

## GET /health
Returns process health.

## GET /api/signals
Query params:
- `limit` (optional, default 20)

## GET /api/signals/latest
Returns the newest signal or `null`.

## POST /api/analyze
Body:
```json
{
  "tokenAddress": "So11111111111111111111111111111111111111112",
  "symbol": "TEST",
  "name": "Test Token",
  "socialLinks": ["https://x.com/example"]
}
```
