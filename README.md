# X Ads MCP x402 OSS (v1.0) — Actual Working Code

Modular, runnable Express server for stablecoin top-ups (ZCHF, USDC, etc.) and compliant X Ads campaign drafts via MCP patterns. Free < $1M USD turnover; 0.1% fee above that to your stablecoin address.

## It Works
```bash
npm install
cp .env.example .env   # optional, defaults are fine for local
npm start
```
Server starts on :3000. Open http://localhost:3000 for the UI, or use curl below.

### Quick Test (curl)
```bash
# Top up
curl -X POST http://localhost:3000/api/topup -H 'Content-Type: application/json' -d '{"userId":"demo","amount":500,"currency":"USDC"}'

# Check balance
curl http://localhost:3000/api/balance/demo

# Buy ads (content check + buffer)
curl -X POST http://localhost:3000/api/buy-ads -H 'Content-Type: application/json' -d '{"userId":"demo","amountUSD":100,"campaignPrompt":"Promote ZCHF stablecoin","objective":"WEBSITE_CLICKS"}'

# ROI / backtest
curl -X POST http://localhost:3000/api/roi -H 'Content-Type: application/json' -d '{"spend":1000}'
curl -X POST http://localhost:3000/api/backtest -H 'Content-Type: application/json' -d '{"budget":1000,"objective":"REACH"}'
```

## Architecture
- `backend/server.js` — routes + validation
- `backend/config.js` — env config
- `backend/store.js` — in-memory balances (swap for DB)
- `backend/contentSafety.js` — multi-pass decision model
- `backend/fx.js` — FX + available spend
- `backend/mcpClient.js` — realistic draft response (extend with real Streamable HTTP + OAuth)

All campaigns stay DRAFT/PAUSED. Activation is explicit. Content checks block prohibited topics.

Official MCP: https://docs.x.com/x-ads-api/mcp | Endpoint: https://ads-api.x.com/mcp
