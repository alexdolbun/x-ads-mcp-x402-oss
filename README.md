# X Ads MCP x402 OSS Framework (v0.9)

Production-oriented open-source framework for topping up with stablecoins (ZCHF, USDC and 100+ currencies) and running compliant, conversion-optimized X Ads campaigns via the official MCP. Built for bot pipelines, agencies, bulk global media buying, and high-commercial verticals with strong safety guardrails.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## New in v0.9 — Stronger Decision Models & Permissionless Launch
- Multi-pass content decision model: absolute blocks for CSAM/illegal, restricted handling for crypto/fintech/neobanks, licensed casino/prediction/skills-based, and commercially allowed 18+ adult products.
- Permissionless launch: sufficient stablecoin top-up (covering spend + 25% buffer + fee) + passed checks enables draft creation. Activation remains explicit.
- Enhanced best practices by marginality (high-margin SaaS/fintech → awareness).
- Budget packages & realistic backtests ($1k / $100k etc. with 2026 open-market CPM/CPC).
- MCP formats: objectives, goals (WEBSITE_CONVERSIONS requires Pixel), placements, bid strategies.
- Pixel + Conversion API guidance and ROI calculators retained and strengthened.

## Official Docs
- MCP: https://docs.x.com/x-ads-api/mcp | https://docs.x.com/x-ads-api/mcp/reference
- Endpoint: https://ads-api.x.com/mcp
- Conversion API: https://docs.x.com/x-ads-api/measurement/web-conversions
- Policies: gambling, financial/crypto, adult, child safety (linked in docs/)

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

See `docs/CONTENT_SAFETY.md`, `docs/BEST_PRACTICES_CONVERSION.md`, `docs/BUDGET_PACKAGES.md`, `docs/MCP_FORMATS.md`.
