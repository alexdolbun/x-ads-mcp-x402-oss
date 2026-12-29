# Guardrails & Best Practices (v0.3)

## Balance Buffer
Always keep a reserve (default 25%) so batch campaigns or mid-flight adjustments do not fail. Available spend = balance / (1 + buffer).

## FX & Stablecoin Liquidity
- Check peg deviation and on-chain liquidity before accepting large top-ups.
- Normalize all currencies to USD-equivalent for internal balance.
- Support ZCHF, EURC, USDC, USDT, and top fiat currencies via FX rates.

## X Pixel & Conversion Tracking
- For any website or purchase objective, install X Pixel base code on all pages.
- Create specific events (Purchase, Lead, Add to Cart) in Events Manager.
- Prefer Conversion API for reliable server-side tracking and deduplication.
- Official docs: https://business.x.com/en/help/campaign-measurement-and-analytics/conversion-tracking-for-websites

## ROI & Objectives
- Support CPM (reach), CPC (traffic), Target CPA / Purchase (sales).
- ROI calculator helps set realistic budgets before spending.
- Nothing is activated automatically — explicit confirmation required.

## Bulk / Agency Scenarios
Ireland/UK agencies often buy in EUR/GBP and run global campaigns. Framework tracks original currency while billing in USD-equivalent. Suitable for large media buyers who need multi-currency top-ups and batch drafting.
