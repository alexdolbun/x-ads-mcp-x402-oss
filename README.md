# X Ads MCP x402 OSS Framework

Open-source framework for topping up balances with stablecoins (via x402 protocol) and purchasing/managing X Ads through MCP servers (official or custom).

## Key Features
- **x402 Integration**: Accept top-ups in stablecoins like ZCHF, USDC, etc. on EVM and non-EVM chains using the HTTP 402 payment protocol.
- **X Ads MCP**: Interface to official X Ads MCP (https://ads-api.x.com/mcp) or any compatible MCP for campaign creation, management, and analytics.
- **Bot Pipeline Ready**: Triggered via emails to addresses like alexdolbun@mail.grokbot.com, cto@unicornsmap.com, or web interface.
- **Pricing Model**: Free to use for entities with < $1M USD annual turnover. 0.1% fee on transactions for higher turnover, paid to a designated stablecoin address (EVM or non-EVM).
- Easy backend + frontend framework for anyone to deploy and customize.

## Architecture
- Backend: Simple Node.js/Express server (extendable to Python/FastAPI).
- Frontend: Minimal HTML/JS interface for top-up and ad purchase.
- Payment: x402-compatible endpoints for agentic or human payments.
- Fee Logic: Tracks user turnover; applies 0.1% if threshold exceeded.

## Quick Start
1. Clone the repo.
2. `npm install`
3. Configure fee recipient address and turnover tracking in config.
4. `node backend/server.js`
5. Open frontend or integrate with your bot email pipeline.

## License
MIT - Free and open for all, with the fee structure for high-volume users as described.

First iteration - contributions welcome! Integrate with your @bot or MCP setups.

See https://docs.x.com/x-ads-api/mcp for official X Ads MCP.
See x402 protocol for payments (Coinbase/Cloudflare initiative).
