# X Ads MCP x402 OSS Framework (v0.4)

Super smart open-source tool for topping up with stablecoins (ZCHF, USDC and 100+ currencies via FX) and running high-quality X Ads campaigns through official or custom MCPs. Optimized for bot pipelines, agencies, and bulk global media buying.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## New in v0.4 — Bulk & Agency Excellence
- **Expanded multi-currency FX**: Support for top currencies used by Ireland/UK agencies (EUR, GBP, CHF, USD, CAD, AUD, JPY, etc.) with ECB-style rate stubs and liquidity checks. Normalize all top-ups to USD-equivalent balance while preserving original currency metadata.
- **Batch campaign drafting**: New `/api/batch-buy-ads` endpoint for creating multiple DRAFT campaigns/line items in one call — ideal for media buyers running global or multi-market campaigns.
- **Agency mode stubs**: Multi-user balance tracking, agency fee overlays, and bulk activation reminders.
- **Ireland & UK media buyer context**: Documentation on firms like Wolfgang Digital (Dublin), Core/Starcom (Ireland), Social Boost, Koozai, Oban International, and others who buy in local currencies (EUR/GBP) and run global campaigns. X Ads often bills in local currency where supported or USD/EUR otherwise.
- **Marginal bulk options**: Notes on agency ad accounts, DSPs, and platforms for high-volume buying alongside direct X Ads MCP.
- Strengthened buffer (25% default), pixel recommendations, ROI calculator, and guardrails from prior versions.

## Official Documentation
### X Ads MCP
- Overview: https://docs.x.com/x-ads-api/mcp
- Reference (tools → endpoints): https://docs.x.com/x-ads-api/mcp/reference
- Product: https://business.x.com/en/products/mcp
- Endpoint: `https://ads-api.x.com/mcp` (read-only: `?read_only=true`)
- Key tools: create_campaign (always PAUSED), create_line_item (budgets live here), activate_*, list_web_event_tags / create_web_event_tag for Pixel.

### Conversion Tracking & Pixel
- https://business.x.com/en/help/campaign-measurement-and-analytics/conversion-tracking-for-websites
- Conversion API: https://docs.x.com/x-ads-api/measurement/web-conversions

### x402 & FX
- https://docs.x402.org/
- Multi-currency support via CAIP-2 networks and stablecoins.

### X Ads Billing Currencies
- Local currency where supported; otherwise USD or EUR. See https://business.x.com/en/help/account-setup/billing-basics/ads-currency

## Bulk / Agency Scenarios
Ireland agencies (Wolfgang Digital, Core, Starcom) and UK firms (Social Boost, Koozai, Oban) frequently manage multi-currency budgets for global reach. This framework lets them top up in ZCHF/EUR/GBP/USDC, apply buffers, calculate ROI, draft batches via MCP, and track fees — all while staying free under $1M turnover.

Other bulk options: Agency ad accounts (higher trust), DSPs for programmatic, or direct MCP for AI-native control.

## Quick Start
```bash
npm install
cp .env.example .env   # set FEE_ADDRESS, BUFFER_PERCENT, etc.
npm start
```

See `docs/AGENCY_BULK.md` for deeper notes.
