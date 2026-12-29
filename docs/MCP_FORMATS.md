# MCP Formats & Configuration Guide

All campaigns/line items created DRAFT/PAUSED via MCP. Activate only after review.

## Core Tools
- create_campaign → always PAUSED
- create_line_item → set objective, goal, placements, bid_strategy, daily_budget_amount_local_micro, primary_web_event_tag (for conversions)
- activate_campaign / activate_line_item
- add_targeting_criterion
- list_line_item_placements (validate combos)

## Example Line Item Params (conceptual)
- objective: WEBSITE_CLICKS
- goal: WEBSITE_CONVERSIONS
- placements: ALL_ON_TWITTER
- bid_strategy: AUTO
- pay_by: IMPRESSION (for conversion opt)
- primary_web_event_tag: <pixel id>

Budgets live on line items (v12). No campaign-level budget optimization beyond LINE_ITEM.

See official: https://docs.x.com/x-ads-api/mcp/reference
