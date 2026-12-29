# X Ads MCP x402 OSS Framework

Open-source framework enabling anyone to top up balances with stablecoins (ZCHF, USDC, etc.) via the **x402** protocol and then purchase/manage **X Ads** through official or custom MCP servers. Designed for seamless integration into bot pipelines (email triggers) or a simple web interface.

**Free for entities with < $1M USD annual turnover.** 0.1% fee on transactions above that threshold, paid to a designated stablecoin address (EVM or non-EVM).

## Official Documentation & Key URLs

### X Ads MCP
- Overview & Setup: https://docs.x.com/x-ads-api/mcp
- Markdown version: https://docs.x.com/x-ads-api/mcp.md
- API Reference (tool → endpoint mapping): https://docs.x.com/x-ads-api/mcp/reference
- Product page: https://business.x.com/en/products/mcp
- **Live endpoint**: `https://ads-api.x.com/mcp`
- **Read-only endpoint**: `https://ads-api.x.com/mcp?read_only=true`

### x402 Payment Protocol
- Official docs: https://docs.x402.org/
- Introduction: https://docs.x402.org/introduction
- Networks & Tokens: https://docs.x402.org/core-concepts/network-and-token-support
- Quickstart for Sellers: https://docs.x402.org/getting-started/quickstart-for-sellers
- GitHub (spec + SDKs): https://github.com/x402-foundation/x402

## Important Nuances of X Ads MCP
- **~101–104 tools** covering the full campaign lifecycle (accounts, campaigns, line items, analytics, targeting, audiences, creatives/media, conversion tracking, Lead Gen, apps).
- **Safety first**: All new campaigns and line items are created in **DRAFT / PAUSED** state. Nothing spends until explicitly activated via tool or in X Ads Manager.
- Budgets, schedules, and pacing live primarily on **line items** (ad groups) in Ads API v12, not on the campaign itself.
- Authentication: OAuth 2.0 (PKCE S256). Scopes: `ads.read`, `ads.write`, optional `media`, `offline.access` (required for long-lived tokens).
- No extra API credits needed for MCP usage — you only pay normal ad spend upon activation.
- Grok Bot has a one-click connector at grok.com/connectors. Other clients (Claude, ChatGPT, Cursor, custom agents) need an X Developer App enrolled in an Ads Project.
- Media upload limits: ~5 MB images, 15 MB GIFs, 16 MB videos.
- Token lifetime ~2 hours without `offline.access`.
- Permissions are scoped to the X user's Ads Manager access (team/agency roles carry over).

## Architecture (v0.2)
- **Backend** (Express): Config-driven, in-memory store (swap for DB), x402-ready top-up, fee logic, email webhook, MCP proxy stub.
- **Frontend**: Conversational chat-style UI inspired by the official Grok Bot ad creation flow.
- **Extensible**: Easy to add real `@x402/express` middleware, MCP client (Streamable HTTP + OAuth), persistent storage, multi-chain fee settlement.

## Quick Start
```bash
git clone https://github.com/alexdolbun/x-ads-mcp-x402-oss.git
cd x-ads-mcp-x402-oss
npm install
cp .env.example .env   # set FEE_ADDRESS, etc.
npm start
```
Open http://localhost:3000

## Bot / Email Pipeline Integration
Point your bot (or email processor) at `POST /email-webhook`. Expected payload includes instructions from addresses such as:
- alexdolbun@mail.grokbot.com
- cto@unicornsmap.com

Parse the email body for top-up or campaign requests and route them accordingly.

## Pricing Model Implementation
- Track cumulative turnover per user.
- If turnover > $1,000,000 USD → apply 0.1% fee on the ad purchase amount.
- Fee is deducted from balance and (in production) transferred to `FEE_ADDRESS` in the chosen stablecoin.

## Roadmap / Next Iterations
- Full x402 facilitator integration (exact / upto schemes).
- Real MCP client with OAuth token management.
- Database persistence + user accounts.
- Multi-MCP support (your MCP or any third-party).
- ZCHF and additional stablecoin routing.

MIT License. Contributions welcome.
