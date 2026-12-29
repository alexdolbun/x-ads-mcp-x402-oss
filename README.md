# X Ads MCP x402 OSS Framework (v0.7)

Super smart open-source tool for topping up with stablecoins (ZCHF, USDC and 100+ currencies via FX) and running high-quality, conversion-optimized, compliant X Ads campaigns through official or custom MCPs. Optimized for bot pipelines, agencies, bulk global media buying, stablecoin/crypto projects, and maximum ROAS across product categories — with strong content safety.

**Free < $1M USD turnover. 0.1% fee above that to your stablecoin address (EVM or non-EVM).**

## New in v0.7 — Content Safety, Decision Models & Permissionless Launch
- **Strong decision models for creatives**: Multi-check stubs that flag or block restricted topics before drafting. Absolute zero-tolerance for child sexual exploitation material (CSAM), illegal goods, or content that could put operators at legal risk.
- **Allowed high-commercial categories**: Documentation and guardrails for crypto/fintech/neobanks (certification + licenses required), licensed casino/prediction markets/skills-based games (geo-restricted + pre-authorization), and commercially allowed adult products for 18+ (e.g. lingerie, education) — not prohibited sexual content.
- **Permissionless launch advertising**: If a user tops up enough stablecoins to cover the campaign + buffer + any premium, the system allows drafting after passing content checks. No traditional payment rails needed.
- **Restricted topics block**: Explicit lists and rejection logic for child/adult mixed content, strange/illegal stuff, unlicensed gambling, etc.
- Retained: buffer (25%), FX/liquidity, batch drafting, Pixel/ROI, agency notes, CMC discovery, best practices by marginality, budget packages/backtests, MCP formats.

## Official Documentation
### X Ads MCP
- https://docs.x.com/x-ads-api/mcp
- https://docs.x.com/x-ads-api/mcp/reference
- Endpoint: `https://ads-api.x.com/mcp`

### Policies
- Gambling: https://business.x.com/en/help/ads-policies/ads-content-policies/gambling-content
- Financial / Crypto: https://business.x.com/en/help/ads-policies/ads-content-policies/financial-services
- Adult: https://help.x.com/en/business-and-advertising/adult-or-sexual-products-and-services
- Child Safety: https://help.x.com/en/rules-and-policies/child-safety

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

See `docs/CONTENT_SAFETY.md` and `docs/ALLOWED_CATEGORIES.md`.
