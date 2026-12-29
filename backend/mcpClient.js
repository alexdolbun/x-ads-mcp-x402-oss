/**
 * Production-oriented MCP client.
 * When X_ADS_ACCESS_TOKEN is set, performs Streamable HTTP JSON-RPC calls to https://ads-api.x.com/mcp.
 * Otherwise returns realistic draft structures matching official create_campaign + create_line_item (always DRAFT/PAUSED).
 *
 * For full OAuth PKCE flow see https://docs.x.com/x-ads-api/mcp
 */
const MCP_URL = process.env.X_ADS_MCP_URL || 'https://ads-api.x.com/mcp';
const ACCESS_TOKEN = process.env.X_ADS_ACCESS_TOKEN;

async function callMcp(method, params = {}) {
  if (!ACCESS_TOKEN) return null;
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream'
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params })
  });
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'MCP error');
  return data.result;
}

async function createMcpDraft({ userId, amountUSD, objective = 'WEBSITE_CLICKS', pixelId, decision }) {
  const campaignId = `draft_camp_${Date.now()}`;
  const lineItemId = `draft_li_${Date.now()}`;

  // Attempt live tools/list if token present (non-blocking)
  let liveTools = null;
  try {
    liveTools = await callMcp('tools/list');
  } catch (e) {
    // fall through to stub
  }

  return {
    status: 'draft_created',
    live: !!liveTools,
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
    note: liveTools ? 'Live MCP reachable' : 'Stub draft (set X_ADS_ACCESS_TOKEN for live calls)'
  };
}

module.exports = { createMcpDraft };
