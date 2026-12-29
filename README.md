# X Ads MCP x402 OSS Framework (v1.0)

Working open-source framework for topping up with stablecoins (ZCHF, USDC and 100+ currencies) and drafting compliant X Ads campaigns. Local features (top-up, balance, content checks, ROI, backtest, Pixel snippet, batch drafts) are fully operational.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## What works right now
- Stablecoin top-up with FX normalization and 25% buffer enforcement.
- Multi-pass content decision model (absolute blocks for CSAM/illegal; restricted categories flagged).
- Permissionless draft creation once balance covers spend + buffer + fee.
- ROI calculator and budget backtests using 2026 open-market benchmarks.
- Pixel base-code endpoint.
- Simple web UI that talks to the APIs.
- Email webhook stub for bot pipeline.

Real MCP calls (OAuth to `https://ads-api.x.com/mcp`) and on-chain x402 settlement remain extension points (see `backend/mcpClient.js`).

## Quick Start
```bash
npm install
cp .env.example .env   # optional
npm start
```
Open http://localhost:3000

## Key Endpoints
- `GET /health`
- `POST /api/topup`
- `POST /api/buy-ads`
- `POST /api/batch-buy-ads`
- `POST /api/roi`
- `POST /api/backtest`
- `GET /api/pixel-snippet`
- `GET /api/balance/:userId`

See `docs/` for policies, best practices, and MCP formats.
