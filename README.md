# X Ads MCP x402 OSS — Production-Ready Framework (v1.1)

Super-efficient, modular open-source framework for topping up with stablecoins (ZCHF, USDC and 100+ currencies) and creating compliant, conversion-optimized X Ads campaign drafts via MCP patterns. Designed for bot pipelines, agencies, and bulk global buyers.

**Free for < $1M USD turnover. 0.1% fee above that paid to your stablecoin address (EVM or non-EVM).**

## Production Characteristics
- Modular, validated, logged Express server
- Multi-pass content safety (absolute blocks + restricted categories)
- 25% buffer + fee enforcement on every spend
- FX normalization + available-spend calculation
- Realistic MCP draft payloads matching official Ads API v12 (always DRAFT/PAUSED)
- Pixel / Conversion API guidance + ROI / backtest endpoints
- In-memory store ready for Redis/Postgres swap
- Clear extension points for live Streamable HTTP MCP client + OAuth 2.0 PKCE and x402 facilitator

## Quick Start (works immediately)
```bash
npm install
cp .env.example .env   # optional
npm start
```
Server: http://localhost:3000  |  Health: /health  |  UI: /

### Production Curl Examples
```bash
# Top-up
curl -X POST http://localhost:3000/api/topup -H 'Content-Type: application/json' -d '{"userId":"demo","amount":500,"currency":"USDC"}'

# Balance (shows available after buffer)
curl http://localhost:3000/api/balance/demo

# Buy ads (content check + buffer + fee)
curl -X POST http://localhost:3000/api/buy-ads -H 'Content-Type: application/json' -d '{"userId":"demo","amountUSD":100,"campaignPrompt":"Promote ZCHF stablecoin","objective":"WEBSITE_CLICKS"}'

# ROI / backtest
curl -X POST http://localhost:3000/api/roi -H 'Content-Type: application/json' -d '{"spend":1000}'
curl -X POST http://localhost:3000/api/backtest -H 'Content-Type: application/json' -d '{"budget":1000,"objective":"REACH"}'
```

## Live MCP Wiring (production extension)
Replace `backend/mcpClient.js` with a real Streamable HTTP client:
```js
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const transport = new StreamableHTTPClientTransport(
  new URL("https://ads-api.x.com/mcp"),
  { requestInit: { headers: { Authorization: "Bearer " + process.env.X_ACCESS_TOKEN } } }
);
// then call tools/list and tools/call for create_campaign / create_line_item
```
OAuth 2.0 PKCE scopes: ads.read, ads.write, offline.access. Campaigns always created DRAFT.

Official docs: https://docs.x.com/x-ads-api/mcp | https://docs.x.com/x-ads-api/mcp/reference
