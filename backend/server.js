require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ── Configuration ────────────────────────────────────────
const CONFIG = {
  FEE_THRESHOLD_USD: Number(process.env.FEE_THRESHOLD_USD) || 1_000_000,
  FEE_PERCENTAGE: Number(process.env.FEE_PERCENTAGE) || 0.001, // 0.1%
  FEE_ADDRESS: process.env.FEE_ADDRESS || '0xYourStablecoinAddressHere',
  X_ADS_MCP_URL: process.env.X_ADS_MCP_URL || 'https://ads-api.x.com/mcp',
  X_ADS_MCP_READONLY: process.env.X_ADS_MCP_READONLY || 'https://ads-api.x.com/mcp?read_only=true',
};

// ── In-memory store (replace with Redis/Postgres in production) ──
const store = {
  balances: {},     // userId -> USD-equivalent balance
  turnovers: {},    // userId -> cumulative USD turnover
  users: {},        // optional metadata
};

function getBalance(userId) {
  return store.balances[userId] || 0;
}

function addTurnover(userId, amount) {
  store.turnovers[userId] = (store.turnovers[userId] || 0) + amount;
  return store.turnovers[userId];
}

function shouldApplyFee(userId) {
  return (store.turnovers[userId] || 0) > CONFIG.FEE_THRESHOLD_USD;
}

// ── Routes ────────────────────────────────────────────

/**
 * Top-up endpoint — ready for x402 middleware.
 * In production: use @x402/express or custom facilitator verification.
 * Supported assets: ZCHF, USDC, USDT, etc. (any CAIP-2 network via x402).
 */
app.post('/api/topup', (req, res) => {
  const { userId, amount, currency = 'USDC', chain, paymentProof } = req.body;

  if (!userId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'userId and positive amount required' });
  }

  // TODO: Verify x402 PAYMENT-SIGNATURE / facilitator settlement here
  // Example: const settled = await facilitator.verify(paymentProof);

  store.balances[userId] = getBalance(userId) + amount;
  const newTurnover = addTurnover(userId, amount);

  res.json({
    success: true,
    balance: store.balances[userId],
    turnover: newTurnover,
    currency,
    chain,
    message: 'Top-up recorded. Integrate real x402 settlement for production.',
  });
});

/**
 * Buy / create X Ads campaign via MCP.
 * Deducts balance + optional 0.1% fee, then proxies to MCP (stub).
 */
app.post('/api/buy-ads', async (req, res) => {
  const { userId, amount, campaignPrompt, mcpUrl } = req.body;

  if (!userId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'userId and positive amount required' });
  }

  const balance = getBalance(userId);
  const fee = shouldApplyFee(userId) ? amount * CONFIG.FEE_PERCENTAGE : 0;
  const total = amount + fee;

  if (balance < total) {
    return res.status(402).json({
      error: 'Insufficient balance',
      required: total,
      balance,
      fee,
    });
  }

  store.balances[userId] = balance - total;
  // In production: transfer `fee` to CONFIG.FEE_ADDRESS via stablecoin

  // Stub MCP call — replace with real Streamable HTTP + OAuth client
  const targetMcp = mcpUrl || CONFIG.X_ADS_MCP_URL;
  const mcpResult = {
    status: 'draft_created',
    message: 'Campaign created in DRAFT state (nothing spends until activated).',
    prompt: campaignPrompt,
    mcpEndpoint: targetMcp,
    note: 'Real implementation should call tools such as create_campaign / create_line_item via MCP JSON-RPC.',
  };

  res.json({
    success: true,
    balanceAfter: store.balances[userId],
    feeApplied: fee,
    feeRecipient: CONFIG.FEE_ADDRESS,
    mcp: mcpResult,
  });
});

/**
 * Email webhook for bot pipeline.
 * Expects JSON with from, subject, body, etc.
 */
app.post('/api/email-webhook', (req, res) => {
  const { from, subject, body, text } = req.body;
  const content = body || text || '';

  console.log(`[email-webhook] from=${from} subject=${subject}`);

  // Simple command parser (extend as needed)
  const lower = content.toLowerCase();
  let action = 'unknown';
  if (lower.includes('top up') || lower.includes('topup')) action = 'topup';
  else if (lower.includes('campaign') || lower.includes('ads') || lower.includes('advertise')) action = 'buy-ads';

  res.json({
    received: true,
    from,
    detectedAction: action,
    note: 'Route to /api/topup or /api/buy-ads based on parsed intent. Integrate with your Grok Bot / email processor.',
  });
});

app.get('/api/balance/:userId', (req, res) => {
  const { userId } = req.params;
  res.json({
    userId,
    balance: getBalance(userId),
    turnover: store.turnovers[userId] || 0,
    feeApplies: shouldApplyFee(userId),
  });
});

app.get('/api/config', (req, res) => {
  res.json({
    feeThreshold: CONFIG.FEE_THRESHOLD_USD,
    feePercentage: CONFIG.FEE_PERCENTAGE,
    xAdsMcp: CONFIG.X_ADS_MCP_URL,
    xAdsMcpReadonly: CONFIG.X_ADS_MCP_READONLY,
  });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS v0.2 listening on http://localhost:${PORT}`);
  console.log(`Official MCP: ${CONFIG.X_ADS_MCP_URL}`);
});
