/**
 * Local MCP draft simulator.
 * In production replace with real Streamable HTTP MCP client + OAuth 2.0 PKCE.
 * Endpoint: https://ads-api.x.com/mcp
 * Always creates DRAFT/PAUSED — never auto-activates.
 */
async function createMcpDraft({ userId, amountUSD, objective = 'WEBSITE_CLICKS', pixelId, decision }) {
  const draftId = 'draft_' + Math.random().toString(36).slice(2, 10);
  return {
    status: 'draft_created',
    draftId,
    objective,
    amountUSD,
    message: 'PAUSED. Activate after review. Content checks passed.',
    pixelRecommended: !pixelId && String(objective).includes('CONVERSION'),
    decisionCategory: decision?.category || 'general',
    note: 'Local simulator. Replace with real MCP create_campaign / create_line_item (always DRAFT).',
    nextSteps: [
      'Review creative and targeting',
      'Add X Pixel if conversion objective',
      'Call activate_campaign / activate_line_item only when ready'
    ]
  };
}

module.exports = { createMcpDraft };
