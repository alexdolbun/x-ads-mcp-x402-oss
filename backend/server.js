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
  BUFFER_PERCENT: Number(process.env.BUFFER_PERCENT) || 0.25,
  MIN_CAMPAIGN_USD: Number(process.env.MIN_CAMPAIGN_USD) || 50,
};

// Expanded rates for top currencies used by agencies (stub — replace with live ECB/oracle)
const FX_RATES = {
  USD: 1, EUR: 1.08, GBP: 1.27, CHF: 1.13, ZCHF: 1.13,
  CAD: 0.74, AUD: 0.66, JPY: 0.0067, SEK: 0.096, NOK: 0.094,
  DKK: 0.145, PLN: 0.25, CZK: 0.043, HUF: 0.0027, MXN: 0.050,
  BRL: 0.18, INR: 0.012, SGD: 0.75, HKD: 0.13, KRW: 0.00072,
  USDC: 1, USDT: 1, EURC: 1.08
};

const store = { balances: {}, turnovers: {}, users: {}, batches: [] };

async function checkStablecoinLiquidity(currency, amount, chain) {
  return { healthy: true, slippageEstimate: 0.002, pegDeviation: 0.001, note: 'Stub' };
}

async function convertToUSD(amount, currency) {
  const rate = FX_RATES[currency.toUpperCase()] || 1;
  return { usd: amount * rate, rate, source: 'stub-ECB-style' };
}

function getBalance(userId) { return store.balances[userId] || 0; }
function shouldApplyFee(userId) { return (store.turnovers[userId] || 0) > CONFIG.FEE_THRESHOLD_USD; }

app.post('/api/topup', async (req, res) => {
  const { userId, amount, currency = 'USDC', chain = 'base', agencyId } = req.body;
  if (!userId || !amount || amount <= 0) return res.status(400).json({ error: 'Invalid input' });

  const liquidity = await checkStablecoinLiquidity(currency, amount, chain);
  if (!liquidity.healthy) return res.status(400).json({ error: 'Liquidity check failed', details: liquidity });

  const { usd, rate } = await convertToUSD(amount, currency);
  store.balances[userId] = getBalance(userId) + usd;
  store.turnovers[userId] = (store.turnovers[userId] || 0) + usd;

  res.json({
    success: true,
    creditedUSD: usd,
    original: { amount, currency, rate },
    balanceUSD: store.balances[userId],
    liquidity,
    agencyId,
    message: 'Top-up accepted. Buffer enforced on all spends. Suitable for Ireland/UK agency multi-currency flows.',
  });
});

app.post('/api/buy-ads', async (req, res) => {
  const { userId, amountUSD, campaignPrompt, objective = 'WEBSITE_CONVERSIONS', pixelId, batchId } = req.body;
  if (!userId || !amountUSD || amountUSD < CONFIG.MIN_CAMPAIGN_USD) {
    return res.status(400).json({ error: `Minimum $${CONFIG.MIN_CAMPAIGN_USD}` });
  }

  const balance = getBalance(userId);
  const required = amountUSD * (1 + CONFIG.BUFFER_PERCENT);
  const fee = shouldApplyFee(userId) ? amountUSD * CONFIG.FEE_PERCENTAGE : 0;
  const totalRequired = required + fee;

  if (balance < totalRequired) {
    return res.status(402).json({ error: 'Insufficient balance including buffer', requiredWithBuffer: totalRequired, balance });
  }

  store.balances[userId] = balance - (amountUSD + fee);

  const result = {
    status: 'draft_created',
    objective,
    batchId,
    message: 'Created PAUSED. Activate explicitly via MCP (activate_campaign / activate_line_item).',
    pixelRecommended: !pixelId && objective.includes('CONVERSION'),
    bufferReserved: amountUSD * CONFIG.BUFFER_PERCENT,
  };

  res.json({ success: true, balanceAfter: store.balances[userId], feeApplied: fee, mcp: result });
});

// New: Batch drafting for agencies
app.post('/api/batch-buy-ads', async (req, res) => {
  const { userId, campaigns = [], agencyId } = req.body; // campaigns: [{amountUSD, prompt, objective, pixelId}]
  if (!Array.isArray(campaigns) || campaigns.length === 0) return res.status(400).json({ error: 'campaigns array required' });

  let totalUSD = 0;
  const results = [];
  for (const c of campaigns) {
    const amt = c.amountUSD || 0;
    if (amt < CONFIG.MIN_CAMPAIGN_USD) continue;
    totalUSD += amt;
    // Reuse single logic (simplified)
    const balance = getBalance(userId);
    const required = amt * (1 + CONFIG.BUFFER_PERCENT);
    const fee = shouldApplyFee(userId) ? amt * CONFIG.FEE_PERCENTAGE : 0;
    if (balance < required + fee) {
      results.push({ error: 'Insufficient for this item', amount: amt });
      continue;
    }
    store.balances[userId] -= (amt + fee);
    results.push({
      status: 'draft_created',
      amountUSD: amt,
      objective: c.objective || 'WEBSITE_CONVERSIONS',
      fee: fee,
      note: 'PAUSED — review before activation',
    });
  }

  store.batches.push({ userId, agencyId, results, timestamp: new Date().toISOString() });

  res.json({
    success: true,
    totalProcessed: results.length,
    totalUSD,
    balanceAfter: getBalance(userId),
    results,
    message: 'Batch drafts created. Ideal for multi-market Ireland/UK agency workflows.',
  });
});

app.post('/api/roi', (req, res) => {
  const { spend, cpc = 1.5, conversionRate = 0.02, aov = 80, objective = 'CPC' } = req.body;
  let conversions = 0;
  if (objective.includes('CPC') || objective.includes('CLICK')) {
    conversions = (spend / cpc) * conversionRate;
  } else if (objective.includes('CPM') || objective.includes('REACH')) {
    const imps = (spend / 5) * 1000;
    conversions = imps * (conversionRate / 10);
  } else {
    conversions = spend / (cpc || 25);
  }
  const revenue = conversions * aov;
  const cpa = conversions > 0 ? spend / conversions : null;
  const roas = spend > 0 ? revenue / spend : null;

  res.json({
    estimatedConversions: Math.round(conversions),
    estimatedRevenue: Math.round(revenue),
    cpa: cpa ? Number(cpa.toFixed(2)) : null,
    roas: roas ? Number(roas.toFixed(2)) : null,
    recommendation: roas > 2 ? 'Strong' : 'Optimize targeting/creative',
  });
});

app.get('/api/pixel-snippet', (req, res) => {
  const { pixelId = 'YOUR_PIXEL_ID' } = req.query;
  const baseCode = `<!-- X Pixel Base Code -->\n<script>\n!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');\ntwq('config','${pixelId}');\n</script>`;
  res.json({ pixelId, baseCode, docs: 'https://business.x.com/en/help/campaign-measurement-and-analytics/conversion-tracking-for-websites' });
});

app.get('/api/balance/:userId', (req, res) => {
  const bal = getBalance(req.params.userId);
  res.json({
    balanceUSD: bal,
    availableForSpend: Math.max(0, bal / (1 + CONFIG.BUFFER_PERCENT)),
    bufferPercent: CONFIG.BUFFER_PERCENT,
    feeApplies: shouldApplyFee(req.params.userId),
  });
});

app.post('/api/email-webhook', (req, res) => {
  res.json({ received: true, note: 'Bot pipeline ready for alexdolbun@mail.grokbot.com / cto@unicornsmap.com. Route to topup or batch-buy-ads.' });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS v0.4 listening on ${PORT}`);
});
