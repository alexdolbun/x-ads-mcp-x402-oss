# Production Notes (v1.1)

## Current State
- Fully runnable modular server with validation, structured logging, buffer/fee/content enforcement, ROI/Pixel/backtest.
- Realistic MCP draft responses matching official create_campaign + create_line_item (always DRAFT/PAUSED).
- In-memory store (swap for Redis/Postgres in production).
- FX rates are static (replace with live oracle).

## Live MCP Client (next step)
Use official Streamable HTTP transport + user OAuth 2.0 PKCE Bearer token:
- Endpoint: https://ads-api.x.com/mcp
- Scopes: ads.read ads.write offline.access
- Tools: create_campaign, create_line_item, activate_*, etc.
- Never auto-activate; keep DRAFT until explicit user confirmation.

## x402 Settlement
Wire a facilitator (https://docs.x402.org/) in the /api/topup path to settle stablecoin transfers on-chain before crediting balance.

## Content Safety
Multi-pass absolute blocks for CSAM/illegal. Restricted categories (crypto, gambling, adult commercial) flagged with compliance requirements. User confirms responsibility.

## Buffer & Fee
25% buffer required on every spend. 0.1% fee above $1M turnover to configured stablecoin address.
