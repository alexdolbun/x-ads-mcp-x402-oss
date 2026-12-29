# X Ads MCP x402 OSS Framework (v0.3)

Super smart open-source tool for topping up with stablecoins (ZCHF, USDC and 100+ currencies via FX) and running high-quality X Ads campaigns through official or custom MCPs. Built for bot pipelines and direct use.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address.**

## New in v0.3 — Guardrails & Intelligence
- **Balance buffer**: Requires extra reserve (default 25%) before any campaign spend so batches don’t fail mid-flight.
- **FX & liquidity checks**: Best-practice stubs for stablecoin peg health, FX conversion (ECB-style rates), and liquidity verification before accepting top-ups or converting to campaign currency.
- **X Pixel + Conversion tracking**: Automatic recommendations and base-code snippet for website campaigns. Links to official Conversion API and Events Manager.
- **ROI Calculator**: Estimates CPA, ROAS, and break-even for different objectives (CPM / CPC / Target CPA / Purchase).
- **Scenario support**: Website traffic (CPC), Reach (CPM), Sales/Conversions (Target cost per purchase), and batch draft creation.
- **More guardrails**: Explicit DRAFT reminders, pixel status check, minimum viable budget warnings, activation confirmation required.

## Official Documentation
### X Ads MCP
- https://docs.x.com/x-ads-api/mcp
- https://docs.x.com/x-ads-api/mcp/reference
- https://business.x.com/en/products/mcp
- Endpoint: `https://ads-api.x.com/mcp`

### Conversion Tracking & Pixel
- https://business.x.com/en/help/campaign-measurement-and-analytics/conversion-tracking-for-websites
- https://docs.x.com/x-ads-api/measurement/web-conversions
- Pixel base code + event code required for optimization.
- Conversion API for server-side: `POST /12/measurement/conversions/:pixel_id`

### x402
- https://docs.x402.org/
- https://github.com/x402-foundation/x402

## Bulk / Agency Context
Ireland and UK media buyers (e.g. Wolfgang Digital, Zenith/Core, Social Boost, Koozai, etc.) frequently buy in local currencies (EUR, GBP) and run global campaigns. This framework normalizes everything to USD-equivalent balance while preserving original currency metadata for reporting.

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

See `docs/` for deeper nuances and implementation notes.
