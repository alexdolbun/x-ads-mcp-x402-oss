# X Ads MCP x402 OSS Framework (v0.6)

Super smart open-source tool for topping up with stablecoins (ZCHF, USDC and 100+ currencies via FX) and running high-quality, conversion-optimized X Ads campaigns through official or custom MCPs. Optimized for bot pipelines, agencies, bulk global media buying, stablecoin/crypto projects, and maximum ROAS across product categories.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## New in v0.6 — Conversion Excellence & Budget Backtesting
- **Best practices by category / marginality**: Detailed guide sorted by product type, user intent, and buyer sophistication (e.g. high-margin SaaS vs low-margin ecom). Focus on Pixel + Conversion API, autobid + pay-by-impressions, creative testing, and funnel stages.
- **Budget packages & backtest stubs**: Predefined packages ($1k → ~1M views at $1 CPM reach, $100k → ~10M views, etc.) with open-market benchmark data. New endpoints for estimating impressions/clicks/conversions by objective and budget.
- **MCP format configuration**: Documentation and stubs for all configurable line-item objectives, goals, placements, bid strategies, and product types via MCP tools (create_line_item, etc.).
- **Open market data**: Benchmarks from public sources integrated into ROI and package calculators for continuous improvement.
- Retained: buffer (25%), FX/liquidity, batch drafting, Pixel/ROI, agency/Ireland-UK notes, CMC project discovery, stablecoin marketing, promo plan.

## Official Documentation
### X Ads MCP
- Overview: https://docs.x.com/x-ads-api/mcp
- Reference: https://docs.x.com/x-ads-api/mcp/reference
- Endpoint: `https://ads-api.x.com/mcp`
- Key: create_campaign / create_line_item always DRAFT/PAUSED; budgets on line items; objectives like WEBSITE_CLICKS + goal WEBSITE_CONVERSIONS + primary_web_event_tag for Pixel.

### Conversion Tracking
- https://business.x.com/en/help/campaign-measurement-and-analytics/conversion-tracking-for-websites
- Conversion API: https://docs.x.com/x-ads-api/measurement/web-conversions

### Pricing & Benchmarks (open market)
- No minimum spend. Auction-based. Typical US CPM $5–13 by objective; CPC $0.30–3+ by industry.

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

See `docs/BEST_PRACTICES_CONVERSION.md`, `docs/BUDGET_PACKAGES.md`, and `docs/MCP_FORMATS.md`.
