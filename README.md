# X Ads MCP x402 OSS Framework (v0.5)

Super smart open-source tool for topping up with stablecoins (ZCHF, USDC and 100+ currencies via FX) and running high-quality X Ads campaigns through official or custom MCPs. Optimized for bot pipelines, agencies, bulk global media buying, and **stablecoin / crypto project marketing**.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## New in v0.5 — Stablecoin Marketing & CMC Integration
- **CoinMarketCap API stub**: `/api/cmc/projects` pulls (or mocks) data on crypto projects suitable for X Ads promotion. Uses keyless public endpoints where possible (listings, quotes, categories). Ideal for discovering projects that can top up with stablecoins and run campaigns via this OSS framework.
- **Stablecoin marketing notes**: Best practices for promoting stablecoins, DeFi, wallets, exchanges on X. Compliance reminders (certification required for financial products, no token sales, geo restrictions).
- **Promo plan for 11.1K followers**: Collaboration invite tied to https://coinmarketcap.com/community/profile/alexdolbun/ — join the OSS community, top up with ZCHF/USDC, draft campaigns, and amplify via @alexdolbun network.
- Retained: buffer (25%), FX/liquidity checks, batch drafting, Pixel/ROI, agency bulk support, Ireland/UK context.

## Official Documentation
### X Ads MCP
- https://docs.x.com/x-ads-api/mcp
- https://docs.x.com/x-ads-api/mcp/reference
- Endpoint: `https://ads-api.x.com/mcp`

### CoinMarketCap API
- Docs: https://coinmarketcap.com/api/documentation/
- Keyless Public API: prefix paths with `/public-api` on pro-api.coinmarketcap.com (no key needed for listings, simple price, etc.)
- Free Basic tier available for higher limits.

### x402 & Crypto Ads Policies
- https://docs.x402.org/
- X crypto advertising requires certification + local licenses for exchanges/wallets/DeFi; token sales banned; some countries restricted.

## Stablecoin Marketing Use Case
Projects (especially stablecoins, DePIN, AI agents, DeFi) can:
1. Top up balance with ZCHF / USDC / EURC via x402.
2. Pull relevant project data from CMC.
3. Draft conversion-optimized campaigns (with Pixel) in batches.
4. Collaborate with the OSS community and @alexdolbun’s 11.1K CMC followers for amplification.

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

See `docs/STABLECOIN_MARKETING.md` and `docs/PROMO_PLAN.md`.
