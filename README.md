# X Ads MCP x402 OSS — Super-Efficient Production Framework (v1.2)

Modular, high-performance open-source framework for stablecoin top-ups (ZCHF, USDC and 100+ currencies) and compliant X Ads campaign drafts via MCP. Built for bot pipelines, agencies, and bulk global buyers.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## Production Run
```bash
npm install
cp .env.example .env   # set FEE_ADDRESS + optional X_ADS_ACCESS_TOKEN
npm start
```
- Health: `http://localhost:3000/health`
- UI: `http://localhost:3000/`
- All endpoints validated, buffered, and content-checked.

## Core Efficiency
- Modular (config / store / contentSafety / fx / mcpClient) for easy horizontal scaling and DB swap.
- Multi-pass content decision model blocks prohibited content before any draft.
- 25% buffer + fee logic on every spend and batch.
- Live MCP Streamable HTTP when `X_ADS_ACCESS_TOKEN` is set; realistic drafts otherwise.
- x402-ready top-up structure for `@x402/express` + facilitator.

## Official Sources
- MCP: https://docs.x.com/x-ads-api/mcp | https://docs.x.com/x-ads-api/mcp/reference
- Endpoint: https://ads-api.x.com/mcp
- x402: https://docs.x402.org/
- Conversion API: https://docs.x.com/x-ads-api/measurement/web-conversions

See `docs/` for best practices by marginality, agency bulk notes, content safety, budgets, and MCP formats.
