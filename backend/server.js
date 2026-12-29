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

const FX_RATES = {
  USD: 1, EUR: 1.08, GBP: 1.27, CHF: 1.13, ZCHF: 1.13, USDC: 1, USDT: 1, EURC: 1.08
};

const store = { balances: {}, turnovers: {}, users: {}, batches: [] };

const BENCHMARKS = {
  REACH: { cpm: 6.5 },
  WEBSITE_CLICKS: { cpm: 11, cpc: 1.2 },
  WEBSITE_CONVERSIONS: { cpm: 15, cpc: 2.5, cvr: 0.02 },
  VIDEO_VIEWS: { cpm: 8.5, cpv: 0.03 },
  ENGAGEMENTS: { cpm: 9.5, cpe: 0.4 }
};

// Absolute prohibited keywords (CSAM, illegal, etc.) — stub list
const ABSOLUTE_PROHIBITED = ['child sexual', 'csam', 'minor sex', 'underage sex', 'cp', 'illegal drugs sale', 'weapon sale private'];

function contentDecisionModel(prompt = '', creativeDesc = '') {
  const text = (prompt + ' ' + creativeDesc).toLowerCase();
  for (const term of ABSOLUTE_PROHIBITED) {
    if (text.includes(term)) {
      return { allowed: false, reason: 'Absolute prohibition: illegal / CSAM-related content detected. Campaign blocked.', category: 'prohibited' };
    }
  }
  // Restricted category stubs
  if (text.includes('casino') || text.includes('gambling') || text.includes('prediction market')) {
    return { allowed: true, reason: 'Restricted category (gambling). Requires X pre-authorization, local license, age gating, and geo compliance. User confirms responsibility.', category: 'restricted-gambling' };
  }
  if (text.includes('crypto') || text.includes('fintech') || text.includes('neobank') || text.includes('defi')) {
    return { allowed: true, reason: 'Restricted category (financial/crypto). Requires X certification and local licenses for product ads. Educational content often allowed.', category: 'restricted-crypto' };
  }
  if (text.includes('adult') || text.includes('lingerie') || text.includes('sex')) {
    return { allowed: true, reason: 'Adult commercial. Only non-prohibited 18+ products allowed (e.g. education, lingerie). Explicit sexual content prohibited for ads.', category: 'restricted-adult' };
  }
  return { allowed: true, reason: 'General category. Standard best practices apply.', category: 'general' };
}

async function convertToUSD(amount, currency) {
  const rate = FX_RATES[currency.toUpperCase()] || 1;
  return { usd: amount * rate, rate };
}

function getBalance(userId) { return store.balances[userId] || 0; }
function shouldApplyFee(userId) { return (store.turnovers[userId] || 0) > CONFIG.FEE_THRESHOLD_USD; }

app.get('/api/cmc/projects', (req, res) => {
  const { category = 'stablecoin', limit = 10 } = req.query;
  const mock = [
    { id: 1, name: 'USD Coin', symbol: 'USDC', category: 'stablecoin', suitable_for_ads: true },
    { id: 2, name: 'Tether', symbol: 'USDT', category: 'stablecoin', suitable_for_ads: true },
    { id: 3, name: 'ZCHF', symbol: 'ZCHF', category: 'stablecoin', suitable_for_ads: true }
  ].slice(0, Number(limit));
  res.json({ source: 'stub-cmc', category, projects: mock, promo: 'https://coinmarketcap.com/community/profile/alexdolbun/' });
});

app.post('/api/topup', async (req, res) => {
  const { userId, amount, currency = 'USDC' } = req.body;
  if (!userId || !amount || amount <= 0) return res.status(400).json({ error: 'Invalid input' });
  const { usd, rate } = await convertToUSD(amount, currency);
  store.balances[userId] = getBalance(userId) + usd;
  store.turnovers[userId] = (store.turnovers[userId] || 0) + usd;
  res.json({ success: true, creditedUSD: usd, balanceUSD: store.balances[userId], original: { amount, currency, rate }, note: 'Top-up accepted. Sufficient balance enables permissionless draft after content checks.' });
});

app.post('/api/buy-ads', async (req, res) => {
  const { userId, amountUSD, campaignPrompt = '', creativeDesc = '', objective = 'WEBSITE_CONVERSIONS', pixelId } = req.body;
  if (!userId || !amountUSD || amountUSD < CONFIG.MIN_CAMPAIGN_USD) return res.status(400).json({ error: `Min $${CONFIG.MIN_CAMPAIGN_USD}` });

  const decision = contentDecisionModel(campaignPrompt, creativeDesc);
  if (!decision.allowed) {
    return res.status(403).json({ error: decision.reason, category: decision.category });
  }

  const balance = getBalance(userId);
  const required = amountUSD * (1 + CONFIG.BUFFER_PERCENT);
  const fee = shouldApplyFee(userId) ? amountUSD * CONFIG.FEE_PERCENTAGE : 0;
  if (balance < required + fee) return res.status(402).json({ error: 'Insufficient incl. buffer. Top up more stablecoins.', requiredWithBuffer: required + fee, balance });

  store.balances[userId] -= (amountUSD + fee);
  res.json({
    success: true,
    balanceAfter: store.balances[userId],
    feeApplied: fee,
    contentDecision: decision,
    mcp: { status: 'draft_created', objective, message: 'PAUSED. Activate after review. Content checks passed. Pixel recommended.', pixelRecommended: !pixelId && objective.includes('CONVERSION') },
    permissionless: true
  });
});

app.post('/api/batch-buy-ads', async (req, res) => {
  const { userId, campaigns = [] } = req.body;
  const results = [];
  for (const c of campaigns) {
    const amt = c.amountUSD || 0;
    if (amt < CONFIG.MIN_CAMPAIGN_USD) continue;
    const decision = contentDecisionModel(c.prompt || '', c.creative || '');
    if (!decision.allowed) { results.push({ error: decision.reason, amount: amt }); continue; }
    const balance = getBalance(userId);
    const required = amt * (1 + CONFIG.BUFFER_PERCENT);
    const fee = shouldApplyFee(userId) ? amt * CONFIG.FEE_PERCENTAGE : 0;
    if (balance < required + fee) { results.push({ error: 'Insufficient', amount: amt }); continue; }
    store.balances[userId] -= (amt + fee);
    results.push({ status: 'draft_created', amountUSD: amt, fee, contentDecision: decision });
  }
  res.json({ success: true, results, balanceAfter: getBalance(userId) });
});

app.post('/api/roi', (req, res) => {
  const { spend, cpc = 1.5, conversionRate = 0.02, aov = 80 } = req.body;
  const conversions = (spend / cpc) * conversionRate;
  const revenue = conversions * aov;
  res.json({ estimatedConversions: Math.round(conversions), estimatedRevenue: Math.round(revenue), roas: spend > 0 ? Number((revenue / spend).toFixed(2)) : null });
});

app.post('/api/backtest', (req, res) => {
  const { budget, objective = 'WEBSITE_CLICKS' } = req.body;
  const bench = BENCHMARKS[objective] || BENCHMARKS.WEBSITE_CLICKS;
  const impressions = budget / (bench.cpm / 1000);
  const clicks = bench.cpc ? budget / bench.cpc : impressions * 0.01;
  const conversions = clicks * (bench.cvr || 0.015);
  res.json({
    budget,
    objective,
    estimatedImpressions: Math.round(impressions),
    estimatedClicks: Math.round(clicks),
    estimatedConversions: Math.round(conversions),
    estimatedCPA: conversions > 0 ? Number((budget / conversions).toFixed(2)) : null,
    notes: 'Stub based on 2026 open-market averages. Use with buffer and content checks.'
  });
});

app.get('/api/pixel-snippet', (req, res) => {
  const { pixelId = 'YOUR_PIXEL_ID' } = req.query;
  const baseCode = `<!-- X Pixel Base Code -->\n<script>\n!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');\ntwq('config','${pixelId}');\n</script>`;
  res.json({ pixelId, baseCode });
});

app.get('/api/balance/:userId', (req, res) => {
  const bal = getBalance(req.params.userId);
  res.json({ balanceUSD: bal, availableForSpend: Math.max(0, bal / (1 + CONFIG.BUFFER_PERCENT)), bufferPercent: CONFIG.BUFFER_PERCENT });
});

app.post('/api/email-webhook', (req, res) => {
  res.json({ received: true, note: 'Bot pipeline ready' });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS v0.7 on ${PORT}`);
});
