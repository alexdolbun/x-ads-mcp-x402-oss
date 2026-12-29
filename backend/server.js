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
  CMC_API_KEY: process.env.CMC_API_KEY || '', // optional for higher limits
};

const FX_RATES = {
  USD: 1, EUR: 1.08, GBP: 1.27, CHF: 1.13, ZCHF: 1.13,
  CAD: 0.74, AUD: 0.66, JPY: 0.0067, USDC: 1, USDT: 1, EURC: 1.08
};

const store = { balances: {}, turnovers: {}, users: {}, batches: [] };

async function convertToUSD(amount, currency) {
  const rate = FX_RATES[currency.toUpperCase()] || 1;
  return { usd: amount * rate, rate };
}

function getBalance(userId) { return store.balances[userId] || 0; }
function shouldApplyFee(userId) { return (store.turnovers[userId] || 0) > CONFIG.FEE_THRESHOLD_USD; }

// ── CMC stub (keyless public endpoints preferred) ──
app.get('/api/cmc/projects', async (req, res) => {
  const { category = 'stablecoin', limit = 10 } = req.query;
  // Stub: in production call https://pro-api.coinmarketcap.com/public-api/v1/cryptocurrency/listings/latest
  // or /v1/cryptocurrency/categories with filters. Example mock data:
  const mockProjects = [
    { id: 1, name: 'USD Coin', symbol: 'USDC', category: 'stablecoin', market_cap: 35000000000, suitable_for_ads: true },
    { id: 2, name: 'Tether', symbol: 'USDT', category: 'stablecoin', market_cap: 120000000000, suitable_for_ads: true },
    { id: 3, name: 'Euro Coin', symbol: 'EURC', category: 'stablecoin', market_cap: 500000000, suitable_for_ads: true },
    { id: 4, name: 'Swiss Franc Stablecoin', symbol: 'ZCHF', category: 'stablecoin', market_cap: 100000000, suitable_for_ads: true },
    { id: 5, name: 'Example DePIN Project', symbol: 'DEPI', category: 'depin', market_cap: 200000000, suitable_for_ads: true }
  ].slice(0, Number(limit));

  res.json({
    source: 'stub-cmc-keyless',
    category,
    projects: mockProjects,
    note: 'Replace with real call to CMC public-api listings or quotes. Filter for projects that can advertise on X (licensed products preferred).',
    promo: 'Join collab: https://coinmarketcap.com/community/profile/alexdolbun/'
  });
});

app.post('/api/topup', async (req, res) => {
  const { userId, amount, currency = 'USDC', chain = 'base' } = req.body;
  if (!userId || !amount || amount <= 0) return res.status(400).json({ error: 'Invalid input' });

  const { usd, rate } = await convertToUSD(amount, currency);
  store.balances[userId] = getBalance(userId) + usd;
  store.turnovers[userId] = (store.turnovers[userId] || 0) + usd;

  res.json({
    success: true,
    creditedUSD: usd,
    original: { amount, currency, rate },
    balanceUSD: store.balances[userId],
    message: 'Top-up accepted. Buffer enforced. Suitable for stablecoin project campaigns.',
  });
});

app.post('/api/buy-ads', async (req, res) => {
  const { userId, amountUSD, campaignPrompt, objective = 'WEBSITE_CONVERSIONS', pixelId } = req.body;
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

  res.json({
    success: true,
    balanceAfter: store.balances[userId],
    feeApplied: fee,
    mcp: {
      status: 'draft_created',
      objective,
      message: 'Created PAUSED. Activate explicitly. Pixel recommended for conversions.',
      pixelRecommended: !pixelId && objective.includes('CONVERSION'),
    },
  });
});

app.post('/api/batch-buy-ads', async (req, res) => {
  const { userId, campaigns = [] } = req.body;
  if (!Array.isArray(campaigns) || campaigns.length === 0) return res.status(400).json({ error: 'campaigns array required' });

  const results = [];
  for (const c of campaigns) {
    const amt = c.amountUSD || 0;
    if (amt < CONFIG.MIN_CAMPAIGN_USD) continue;
    const balance = getBalance(userId);
    const required = amt * (1 + CONFIG.BUFFER_PERCENT);
    const fee = shouldApplyFee(userId) ? amt * CONFIG.FEE_PERCENTAGE : 0;
    if (balance < required + fee) {
      results.push({ error: 'Insufficient', amount: amt });
      continue;
    }
    store.balances[userId] -= (amt + fee);
    results.push({ status: 'draft_created', amountUSD: amt, fee });
  }

  res.json({ success: true, results, balanceAfter: getBalance(userId) });
});

app.post('/api/roi', (req, res) => {
  const { spend, cpc = 1.5, conversionRate = 0.02, aov = 80 } = req.body;
  const conversions = (spend / cpc) * conversionRate;
  const revenue = conversions * aov;
  res.json({
    estimatedConversions: Math.round(conversions),
    estimatedRevenue: Math.round(revenue),
    roas: spend > 0 ? Number((revenue / spend).toFixed(2)) : null,
  });
});

app.get('/api/pixel-snippet', (req, res) => {
  const { pixelId = 'YOUR_PIXEL_ID' } = req.query;
  const baseCode = `<!-- X Pixel Base Code -->\n<script>\n!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');\ntwq('config','${pixelId}');\n</script>`;
  res.json({ pixelId, baseCode });
});

app.get('/api/balance/:userId', (req, res) => {
  const bal = getBalance(req.params.userId);
  res.json({
    balanceUSD: bal,
    availableForSpend: Math.max(0, bal / (1 + CONFIG.BUFFER_PERCENT)),
    bufferPercent: CONFIG.BUFFER_PERCENT,
  });
});

app.post('/api/email-webhook', (req, res) => {
  res.json({ received: true, note: 'Bot pipeline for alexdolbun@mail.grokbot.com / cto@unicornsmap.com' });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS v0.5 on port ${PORT}`);
});
