# Production Notes (v1.1)

## Running Efficiently
- Modular code (config / store / contentSafety / fx / mcpClient) for easy scaling.
- In-memory store is fast for demos; swap `backend/store.js` for Redis or Postgres in production.
- Set `X_ADS_ACCESS_TOKEN` for live MCP calls (OAuth 2.0 PKCE Bearer).
- Wire `@x402/express` on `/api/topup` for real stablecoin settlement.

## Guardrails Always On
- 25% buffer enforced on every buy and batch.
- Multi-pass content decision model blocks absolute prohibited content before any draft.
- Minimum campaign size.
- Drafts remain PAUSED until explicit activation.

## Next Production Steps
1. Persistent store.
2. Real OAuth token management / refresh.
3. Full Streamable HTTP tool calls (create_campaign, create_line_item).
4. Live FX oracle.
5. Conversion API event sender.
