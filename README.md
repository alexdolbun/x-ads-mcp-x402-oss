# X Ads MCP x402 OSS — Production Framework (v1.3)

Super-efficient modular open-source framework for stablecoin top-ups (ZCHF, USDC and 100+ currencies) and compliant X Ads campaign drafts via MCP. Free < $1M USD turnover; 0.1% fee above that to your stablecoin address.

## Run
```bash
npm install
cp .env.example .env   # set FEE_ADDRESS + optional X_ADS_ACCESS_TOKEN
npm start
```
Health: `/health` · UI: `/`

## Features That Execute
- Multi-pass content decision model (absolute blocks + restricted categories)
- 25% buffer + fee logic on every spend and batch
- FX normalization
- ROI calculator + open-market backtests
- X Pixel snippet
- Live MCP Streamable HTTP when token set; realistic drafts otherwise
- x402-ready top-up structure
- Email webhook for bot pipeline

Official MCP: https://docs.x.com/x-ads-api/mcp | Endpoint: https://ads-api.x.com/mcp
x402: https://docs.x402.org/

See `docs/` for best practices, guardrails, agency notes, and content safety.
