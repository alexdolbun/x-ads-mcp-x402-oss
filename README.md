# X Ads MCP x402 OSS Framework (v0.8)

Production-oriented open-source framework for topping up with stablecoins (ZCHF, USDC and 100+ currencies) and running compliant, conversion-optimized X Ads campaigns via the official MCP. Built for bot pipelines, agencies, bulk global media buying, and high-commercial verticals with strong safety guardrails.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## Architecture (actual engineering)
- Modular backend: config, store, content safety, FX, MCP client stub, routes.
- Strong content decision model with absolute blocks (CSAM/illegal) and restricted category handling.
- Validated request/response schemas, proper error codes, buffer enforcement on every spend.
- In-memory store ready for swap to persistent DB (Redis/Postgres).
- Clear extension points for real OAuth MCP client, x402 facilitator, live FX oracle, and Conversion API.

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

## Key Endpoints
- `POST /api/topup` — stablecoin credit (FX normalized)
- `POST /api/buy-ads` — single campaign draft (content check + buffer)
- `POST /api/batch-buy-ads` — multi-campaign drafts
- `POST /api/roi` / `POST /api/backtest` — calculators
- `GET /api/pixel-snippet`
- `GET /api/balance/:userId`
- `POST /api/email-webhook`

See `docs/` for policies, best practices, and MCP formats.
