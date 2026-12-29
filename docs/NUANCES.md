# X Ads MCP & x402 Nuances (for implementers)

## X Ads MCP
- Endpoint: https://ads-api.x.com/mcp (Streamable HTTP, JSON-RPC)
- Read-only variant: append `?read_only=true`
- Always creates campaigns/line items as DRAFT/PAUSED.
- Budgets live on line items in API v12.
- OAuth 2.0 PKCE + scopes ads.read / ads.write / offline.access.
- ~100+ tools; see https://docs.x.com/x-ads-api/mcp/reference for mapping.
- No developer credits consumed by MCP itself.

## x402
- Uses HTTP 402 + PAYMENT-REQUIRED / PAYMENT-SIGNATURE headers.
- Supports exact and upto schemes; many chains via CAIP-2.
- Facilitators handle settlement (client never pays gas for the authorization).
- Official docs: https://docs.x402.org/
- SDKs available for TypeScript, Python, Go.

## This Framework
- Free < $1M turnover; 0.1% fee thereafter to FEE_ADDRESS.
- Designed so any bot or agent can call the same endpoints after an email trigger or chat message.
- Swap the stubs for real @x402 middleware and an MCP client when ready.
