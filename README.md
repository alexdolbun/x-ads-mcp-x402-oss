# X Ads MCP x402 OSS — Production-Oriented Framework (v1.1)

Super-efficient, modular open-source framework for topping up with stablecoins (ZCHF, USDC and 100+ currencies) and creating compliant, conversion-optimized X Ads campaign drafts via MCP patterns. Designed for bot pipelines, agencies, and bulk global media buying.

**Free for < $1M USD turnover. 0.1% fee above that paid to your stablecoin address (EVM or non-EVM).**

## It Works in Production Patterns
```bash
npm install
cp .env.example .env   # set FEE_ADDRESS, optional X_ADS_ACCESS_TOKEN for live MCP
npm start
```
Server on :3000. Health at `/health`. UI at `/`.

### Live MCP (optional)
Set `X_ADS_ACCESS_TOKEN` (Bearer from OAuth 2.0 PKCE, scopes `ads.read ads.write offline.access`). The MCP client will call `https://ads-api.x.com/mcp` via Streamable HTTP when the token is present; otherwise it returns realistic draft structures.

### x402 Top-ups
The `/api/topup` flow is structured for `@x402/express` middleware. Wire a facilitator (e.g. https://x402.org/facilitator for testnets) and your receiving address.

## Features
- 25% default balance buffer before any spend
- Multi-currency FX normalization + liquidity-ready stubs
- Multi-pass content decision model (absolute blocks for CSAM/illegal; restricted handling for crypto/fintech, licensed gambling, commercial adult)
- Batch campaign drafting
- ROI calculator + open-market backtests
- X Pixel snippet + Conversion API guidance
- Permissionless draft after sufficient stablecoin top-up + checks
- Email webhook for bot pipeline (alexdolbun@mail.grokbot.com, cto@unicornsmap.com)

## Official Docs
- MCP: https://docs.x.com/x-ads-api/mcp | https://docs.x.com/x-ads-api/mcp/reference
- Endpoint: https://ads-api.x.com/mcp
- x402: https://docs.x402.org/
- Conversion API: https://docs.x.com/x-ads-api/measurement/web-conversions

See `docs/` for best practices, guardrails, agency notes, and content safety.
