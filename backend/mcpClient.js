/**
 * Stub for real MCP client.
 * In production replace with Streamable HTTP MCP client + OAuth 2.0 PKCE
 * (scopes: ads.read, ads.write, offline.access).
 * Endpoint: https://ads-api.x.com/mcp
 * Always creates DRAFT/PAUSED — never auto-activates.
 */
async function createMcpDraft({ userId, amountUSD, objective, pixelId, decision }) {
  return {
    status: 'draft_created',
    objective,
    message: 'PAUSED. Activate after review. Content checks passed. Pixel recommended.',
    pixelRecommended: !pixelId && String(objective).includes('CONVERSION'),
    decisionCategory: decision.category,
    note: 'Replace this stub with real MCP create_campaign / create_line_item calls.'
  };
}

module.exports = { createMcpDraft };
