# Budget Packages & Backtest Stubs

Open-market estimates (2026 data). Actual results vary by targeting, creative, season, and auction.

## Example Packages
| Package | Budget | Est. Impressions (Reach @ $5–8 CPM) | Est. Clicks (Traffic @ $0.50–2 CPC) | Notes |
|---------|--------|------------------------------------------|---------------------------------------|-------|
| Micro test | $1k | ~125k–200k | ~500–2k | Learning phase |
| Small | $5k | ~625k–1M | ~2.5k–10k | Scale winners |
| Medium | $10k | ~1.25M–2M | ~5k–20k | Multi-ad-group |
| Large | $100k | ~12.5M–20M | ~50k–200k | Agency / global |

$1k for ~1M views is optimistic (requires very low CPM ~$1); more realistic $5–10 CPM for reach.

## Backtest Stub Endpoint
POST /api/backtest — input budget, objective, industry; output estimated views, clicks, conversions, CPA, ROAS using benchmark ranges.

## Formats Configurable via MCP
- Objectives: WEBSITE_CLICKS, REACH, ENGAGEMENTS, VIDEO_VIEWS, APP_INSTALLS, etc.
- Goals: LINK_CLICKS, SITE_VISITS, WEBSITE_CONVERSIONS, MAX_REACH, etc.
- Placements: ALL_ON_TWITTER, TWITTER_TIMELINE, etc.
- Bid strategies: AUTO (recommended), MAX, TARGET.
- Product types: PROMOTED_TWEETS, MEDIA, etc.
- Creatives: text, image, video, carousel, website cards, Collection Ads (where supported).

Use these packages with the 25% buffer and ROI calculator before committing spend.
