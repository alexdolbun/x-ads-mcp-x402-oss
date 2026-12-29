# MCP Formats & Configuration

Campaigns and line items always created DRAFT/PAUSED. Activate explicitly.

## Key create_line_item Parameters
- objective: WEBSITE_CLICKS, REACH, ENGAGEMENTS, VIDEO_VIEWS, APP_INSTALLS, etc.
- goal: LINK_CLICKS, SITE_VISITS, WEBSITE_CONVERSIONS (requires primary_web_event_tag / Pixel), MAX_REACH, etc.
- placements: ALL_ON_TWITTER, TWITTER_TIMELINE, etc. (validate with list_line_item_placements)
- bid_strategy: AUTO (recommended for conversions), MAX, TARGET
- daily_budget_amount_local_micro (budgets live on line items)
- primary_web_event_tag for conversion optimization

Official: https://docs.x.com/x-ads-api/mcp/reference
