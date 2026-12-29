const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static('../frontend'));

// Config - load from env or config file in production
const FEE_THRESHOLD_USD = 1000000;
const FEE_PERCENTAGE = 0.001; // 0.1%
const FEE_RECIPIENT = process.env.FEE_ADDRESS || '0xYourEVMAddressOrNonEVM'; // Stablecoin address

// In-memory store for demo (use DB in prod)
const balances = {};
const turnovers = {};

// Top-up endpoint - integrate x402 here
app.post('/topup', (req, res) => {
  const { userId, amount, currency, chain } = req.body;
  // TODO: Verify x402 payment signature and settle
  // For now, stub: assume paid
  balances[userId] = (balances[userId] || 0) + amount;
  turnovers[userId] = (turnovers[userId] || 0) + amount;
  res.json({ success: true, balance: balances[userId] });
});

// Buy X Ads via MCP
app.post('/buy-ads', async (req, res) => {
  const { userId, campaignDetails, amount } = req.body;
  if ((balances[userId] || 0) < amount) {
    return res.status(402).json({ error: 'Insufficient balance' });
  }
  let fee = 0;
  if ((turnovers[userId] || 0) > FEE_THRESHOLD_USD) {
    fee = amount * FEE_PERCENTAGE;
    // Send fee to FEE_RECIPIENT via stablecoin transfer
  }
  balances[userId] -= (amount + fee);
  // TODO: Call X Ads MCP (https://ads-api.x.com/mcp) with OAuth to create campaign
  // Use MCP client or proxy the request
  res.json({ success: true, message: 'Campaign draft created via MCP', feeApplied: fee });
});

// Email webhook stub for bot pipeline
app.post('/email-webhook', (req, res) => {
  // Parse email from alexdolbun@mail.grokbot.com etc.
  // Extract instructions, top-up or buy command
  res.json({ received: true });
});

app.get('/balance/:userId', (req, res) => {
  res.json({ balance: balances[req.params.userId] || 0 });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS running on port ${PORT}`);
});
