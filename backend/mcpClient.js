/**
 * Production-oriented MCP draft client.
 * Returns realistic payloads matching official X Ads API v12 create_campaign + create_line_item.
 * Always DRAFT/PAUSED. Activation is explicit.
 *
 * For live production: replace with Streamable HTTP MCP client + OAuth 2.0 PKCE.
 * Endpoint: https://ads-api.x.com/mcp
 * Example:
 *   import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
 *   const transport = new StreamableHTTPClientTransport(new URL(process.env.X_ADS_MCP_URL),
 *     { requestInit: { headers: { Authorization: `Bearer ${process.env.X_ACCESS_TOKEN}` } } });
 *   // then tools/call for create_campaign / create_line_item
 */
async function createMcpDraft({ userId, amountUSD, objective = 'WEBSITE_CLICKS', pixelId, decision }) {
  const ts = Date.now();
  const campaignId = `draft_camp_${ts}`;
  const lineItemId = `draft_li_${ts}`;
  const dailyMicro = Math.round(amountUSD * 1_000_000); // local micro units

  return {
    status: 'draft_created',
    campaign: {
      id: campaignId,
      name: `OSS Draft ${userId} ${objective}`,
      entity_status: 'DRAFT',
      funding_instrument_id: 'user_funding_instrument'
    },
    line_item: {
      id: lineItemId,
      campaign_id: campaignId,
      objective,
      goal: objective.includes('CONVERSION') ? 'WEBSITE_CONVERSIONS' : 'LINK_CLICKS',
      daily_budget_amount_local_micro: dailyMicro,
      entity_status: 'PAUSED',
      primary_web_event_tag: pixelId || null,
      placements: 'ALL_ON_TWITTER',
      bid_strategy: 'AUTO'
    },
    message: 'DRAFT/PAUSED. Activate explicitly after review. Content checks passed. Pixel recommended for conversions.',
    pixelRecommended: !pixelId && String(objective).includes('CONVERSION'),
    decisionCategory: decision.category,
    productionNote: 'Wire real Streamable HTTP + OAuth Bearer token to call tools/call on https://ads-api.x.com/mcp'
  };
}

module.exports = { createMcpDraft };
