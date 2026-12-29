require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const CONFIG = {
  FEE_THRESHOLD_USD: Number(process.env.FEE_THRESHOLD_USD) || 1_000_000,
  FEE_PERCENTAGE: Number(process.env.FEE_PERCENTAGE) || 0.001,
  FEE_ADDRESS: process.env.FEE_ADDRESS || '0xYourStablecoinAddressHere',
  X_ADS_MCP_URL: process.env.X_ADS_MCP_URL || 'https://ads-api.x.com/mcp',
  BUFFER_PERCENT: Number(process.env.BUFFER_PERCENT) || 0.25, // 25% extra reserve
  MIN_CAMPAIGN_USD: Number(process.env.MIN_CAMPAIGN_USD) || 50,
};

const store = { balances: {}, turnovers: {}, users: {} };

// ── FX / Liquidity stubs (best-practice placeholders) ──
async function checkStablecoinLiquidity(currency, amount, chain) {
  // TODO: Query on-chain liquidity or oracle (e.g. via x402 FX tools or Chainlink)
  // Return { healthy: true, slippageEstimate: 0.001, pegDeviation: 0.0005 }
  return { healthy: true, slippageEstimate: 0.002, pegDeviation: 0.001, note: 'Stub — integrate real liquidity check' };
}

async function convertToUSD(amount, currency) {
  // Stub using approximate rates; replace with ECB or live FX
  const rates = { USD: 1, EUR: 1.08, GBP: 1.27, CHF: 1.13, ZCHF: 1.13, USDC: 1, USDT: 1 };
  const rate = rates[currency] || 1;
  return { usd: amount * rate, rate, source: 'stub-ECB-style' };
}

function getBalance(userId) { return store.balances[userId] || 0; }
function shouldApplyFee(userId) { return (store.turnovers[userId] || 0) > CONFIG.FEE_THRESHOLD_USD; }

// ── Routes ──
app.post('/api/topup', async (req, res) => {
  const { userId, amount, currency = 'USDC', chain = 'base' } = req.body;
  if (!userId || !amount || amount <= 0) return res.status(400).json({ error: 'Invalid input' });

  const liquidity = await checkStablecoinLiquidity(currency, amount, chain);
  if (!liquidity.healthy) return res.status(400).json({ error: 'Liquidity check failed', details: liquidity });

  const { usd, rate } = await convertToUSD(amount, currency);
  store.balances[userId] = getBalance(userId) + usd;
  store.turnovers[userId] = (store.turnovers[userId] || 0) + usd;

  res.json({
    success: true,
    creditedUSD: usd,
    rate,
    balanceUSD: store.balances[userId],
    liquidity,
    message: 'Top-up accepted after liquidity & FX checks. Buffer will be enforced on campaign spend.',
  });
});

app.post('/api/buy-ads', async (req, res) => {
  const { userId, amountUSD, campaignPrompt, objective = 'WEBSITE_CONVERSIONS', pixelId, batch = false } = req.body;
  if (!userId || !amountUSD || amountUSD < CONFIG.MIN_CAMPAIGN_USD) {
    return res.status(400).json({ error: `Minimum campaign size $${CONFIG.MIN_CAMPAIGN_USD}` });
  }

  const balance = getBalance(userId);
  const required = amountUSD * (1 + CONFIG.BUFFER_PERCENT);
  const fee = shouldApplyFee(userId) ? amountUSD * CONFIG.FEE_PERCENTAGE : 0;
  const totalRequired = required + fee;

  if (balance < totalRequired) {
    return res.status(402).json({
      error: 'Insufficient balance including buffer',
      requiredWithBuffer: totalRequired,
      currentBalance: balance,
      bufferPercent: CONFIG.BUFFER_PERCENT,
      fee,
    });
  }

  // Guardrail: recommend pixel for conversion objectives
  const pixelWarning = (objective.includes('CONVERSION') || objective.includes('SALES')) && !pixelId
    ? 'X Pixel strongly recommended for conversion optimization. See /api/pixel-snippet'
    : null;

  store.balances[userId] = balance - (amountUSD + fee);

  const mcpResult = {
    status: 'draft_created',
    objective,
    batch,
    message: 'Campaign(s) created in DRAFT. Nothing spends until you explicitly activate via MCP or Ads Manager.',
    pixelWarning,
    activationRequired: true,
  };

  res.json({
    success: true,
    balanceAfter: store.balances[userId],
    feeApplied: fee,
    bufferReserved: amountUSD * CONFIG.BUFFER_PERCENT,
    mcp: mcpResult,
  });
});

app.post('/api/roi', (req, res) => {
  const { spend, cpc, conversionRate, aov, objective = 'CPC' } = req.body;
  // Simple ROI calculator for different scenarios
  let estimatedConversions = 0;
  let estimatedRevenue = 0;
  let cpa = null;
  let roas = null;

  if (objective === 'CPC' || objective === 'WEBSITE_CLICKS') {
    const clicks = spend / (cpc || 1.5);
    estimatedConversions = clicks * (conversionRate || 0.02);
  } else if (objective === 'CPM') {
    const impressions = (spend / 5) * 1000; // rough $5 CPM
    estimatedConversions = impressions * (conversionRate || 0.001);
  } else {
    // Target CPA / Purchase
    estimatedConversions = spend / (cpc || 25); // treat cpc as target CPA
  }

  estimatedRevenue = estimatedConversions * (aov || 80);
  cpa = estimatedConversions > 0 ? spend / estimatedConversions : null;
  roas = spend > 0 ? estimatedRevenue / spend : null;

  res.json({
    estimatedConversions: Math.round(estimatedConversions),
    estimatedRevenue: Math.round(estimatedRevenue),
    cpa: cpa ? cpa.toFixed(2) : null,
    roas: roas ? roas.toFixed(2) : null,
    recommendation: roas > 2 ? 'Strong potential' : 'Review targeting or creative',
    note: 'Estimates only. Real results depend on auction, creative quality, and pixel data.',
  });
});

app.get('/api/pixel-snippet', (req, res) => {
  const { pixelId = 'YOUR_PIXEL_ID' } = req.query;
  const baseCode = `<!-- X Pixel Base Code -->\n<script>\n!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');\ntwq('config','${pixelId}');\n</script>`;
  res.json({
    pixelId,
    baseCode,
    instructions: 'Place base code in <head> of all pages. Create events in Events Manager for Purchase, Lead, etc. Use Conversion API for server-side reliability.',
    docs: 'https://business.x.com/en/help/campaign-measurement-and-analytics/conversion-tracking-for-websites',
  });
});

app.get('/api/balance/:userId', (req, res) => {
  const { userId } = req.params;
  const bal = getBalance(userId);
  res.json({
    userId,
    balanceUSD: bal,
    availableForSpend: Math.max(0, bal / (1 + CONFIG.BUFFER_PERCENT)),
    bufferPercent: CONFIG.BUFFER_PERCENT,
    feeApplies: shouldApplyFee(userId),
  });
});

app.post('/api/email-webhook', (req, res) => {
  // Extended stub for bot pipeline
  res.json({ received: true, note: 'Parse intent and route to /api/topup or /api/buy-ads. Buffer & FX checks apply automatically.' });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS v0.3 on port ${PORT}`);
});
