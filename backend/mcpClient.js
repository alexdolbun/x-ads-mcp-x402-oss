/**
 * Realistic MCP draft stub.
 * Returns structure matching official create_campaign + create_line_item (always DRAFT/PAUSED).
 * Replace with Streamable HTTP MCP client + OAuth 2.0 PKCE for live calls to https://ads-api.x.com/mcp
 */
async function createMcpDraft({ userId, amountUSD, objective = 'WEBSITE_CLICKS', pixelId, decision }) {
  const campaignId = `draft_camp_${Date.now()}`;
  const lineItemId = `draft_li_${Date.now()}`;
  return {
    status: 'draft_created',
    campaign: {
      id: campaignId,
      name: `OSS Draft ${userId} ${objective}`,
      entity_status: 'DRAFT',
      funding_instrument_id: 'user_funding'
    },
    line_item: {
      id: lineItemId,
      campaign_id: campaignId,
      objective,
      goal: objective.includes('CONVERSION') ? 'WEBSITE_CONVERSIONS' : 'LINK_CLICKS',
      daily_budget_amount_local_micro: Math.round(amountUSD * 1_000_000),
      entity_status: 'PAUSED',
      primary_web_event_tag: pixelId || null
    },
    message: 'DRAFT/PAUSED. Activate explicitly after review. Content checks passed.',
    pixelRecommended: !pixelId && String(objective).includes('CONVERSION'),
    decisionCategory: decision.category,
    note: 'Extend this module with real MCP client for live ads-api.x.com/mcp calls.'
  };
}

module.exports = { createMcpDraft };
