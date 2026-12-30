require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const { CONFIG } = require('./config');
const store = require('./store');
const { contentDecisionModel } = require('./contentSafety');
const { convertToUSD, getAvailableSpend } = require('./fx');
const { createMcpDraft } = require('./mcpClient');

const app = express();
const PORT = CONFIG.PORT;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

function shouldApplyFee(userId) {
  return (store.getTurnover(userId) || 0) > CONFIG.FEE_THRESHOLD_USD;
}

function validateUserId(userId) {
  return typeof userId === 'string' && userId.length > 0 && userId.length < 128;
}

function efficiencyScore(objective, cpm, cpc, budget) {
  let base = objective === 'REACH' ? 95 - (cpm || 6.5) * 2.5 :
             objective === 'VIDEO_VIEWS' ? 85 - (cpm || 8.5) * 1.8 :
             objective === 'ENGAGEMENTS' ? 78 - (cpm || 9.5) * 1.5 :
             objective === 'WEBSITE_CLICKS' ? 70 - (cpc || 1.2) * 14 : 50;
  if (budget < 1500) base += 5;
  return Math.max(0, Math.min(100, Math.round(base)));
}

function recommendedObjectives(budget) {
  if (budget < 1500) return ['REACH', 'VIDEO_VIEWS'];
  if (budget < 8000) return ['VIDEO_VIEWS', 'ENGAGEMENTS'];
  return ['WEBSITE_CLICKS', 'WEBSITE_CONVERSIONS'];
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.7.0',
    service: 'x-ads-mcp-x402-oss',
    uptime: process.uptime(),
    mcpLive: !!process.env.X_ADS_ACCESS_TOKEN
  });
});

app.get('/api/cmc/projects', (req, res) => {
  const { category = 'stablecoin', limit = 10 } = req.query;
  const mock = [
    { id: 1, name: 'USD Coin', symbol: 'USDC', category: 'stablecoin', suitable_for_ads: true },
    { id: 2, name: 'Tether', symbol: 'USDT', category: 'stablecoin', suitable_for_ads: true },
    { id: 3, name: 'ZCHF', symbol: 'ZCHF', category: 'stablecoin', suitable_for_ads: true }
  ].slice(0, Math.min(Number(limit) || 10, 50));
  res.json({ source: 'stub-cmc', category, projects: mock, promo: 'https://coinmarketcap.com/community/profile/alexdolbun/' });
});

app.post('/api/topup', async (req, res) => {
  const { userId, amount, currency = 'USDC' } = req.body;
  if (!validateUserId(userId) || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Invalid userId or amount' });
  }
  try {
    const { usd, rate } = await convertToUSD(amount, currency);
    store.credit(userId, usd);
    res.json({
      success: true,
      creditedUSD: usd,
      balanceUSD: store.getBalance(userId),
      original: { amount, currency, rate },
      note: 'Top-up accepted. Sufficient balance (spend + buffer + fee) enables permissionless draft after content checks. Ready for @x402/express middleware.'
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/buy-ads', async (req, res) => {
  const { userId, amountUSD, campaignPrompt = '', creativeDesc = '', objective = 'WEBSITE_CLICKS', pixelId } = req.body;
  if (!validateUserId(userId) || typeof amountUSD !== 'number' || amountUSD < CONFIG.MIN_CAMPAIGN_USD) {
    return res.status(400).json({ error: `Invalid input. Min campaign $${CONFIG.MIN_CAMPAIGN_USD}` });
  }

  const decision = contentDecisionModel(campaignPrompt, creativeDesc);
  if (!decision.allowed) {
    return res.status(403).json({ error: decision.reason, category: decision.category });
  }

  const balance = store.getBalance(userId);
  const required = amountUSD * (1 + CONFIG.BUFFER_PERCENT);
  const fee = shouldApplyFee(userId) ? amountUSD * CONFIG.FEE_PERCENTAGE : 0;
  const totalRequired = required + fee;

  if (balance < totalRequired) {
    return res.status(402).json({
      error: 'Insufficient balance including buffer and fee. Top up more stablecoins for permissionless launch.',
      requiredWithBuffer: totalRequired,
      balance,
      availableForSpend: getAvailableSpend(balance)
    });
  }

  store.debit(userId, amountUSD + fee);
  const mcpResult = await createMcpDraft({ userId, amountUSD, objective, pixelId, decision });
  const recs = recommendedObjectives(amountUSD);

  res.json({
    success: true,
    balanceAfter: store.getBalance(userId),
    feeApplied: fee,
    contentDecision: decision,
    mcp: mcpResult,
    permissionless: true,
    efficiencyHint: recs.includes(objective) ? 'Optimal affordable objective selected' : `Consider ${recs.join(' or ')} for better media value on this budget`,
    note: 'Draft created PAUSED. Activate only after review. Pixel recommended for conversions.'
  });
});

app.post('/api/batch-buy-ads', async (req, res) => {
  const { userId, campaigns = [] } = req.body;
  if (!validateUserId(userId) || !Array.isArray(campaigns)) {
    return res.status(400).json({ error: 'Invalid userId or campaigns array' });
  }

  const results = [];
  for (const c of campaigns) {
    const amt = Number(c.amountUSD) || 0;
    if (amt < CONFIG.MIN_CAMPAIGN_USD) {
      results.push({ error: 'Below minimum', amount: amt });
      continue;
    }
    const decision = contentDecisionModel(c.prompt || '', c.creative || '');
    if (!decision.allowed) {
      results.push({ error: decision.reason, amount: amt, category: decision.category });
      continue;
    }
    const balance = store.getBalance(userId);
    const required = amt * (1 + CONFIG.BUFFER_PERCENT);
    const fee = shouldApplyFee(userId) ? amt * CONFIG.FEE_PERCENTAGE : 0;
    if (balance < required + fee) {
      results.push({ error: 'Insufficient', amount: amt });
      continue;
    }
    store.debit(userId, amt + fee);
    results.push({
      status: 'draft_created',
      amountUSD: amt,
      fee,
      contentDecision: decision,
      mcp: await createMcpDraft({ userId, amountUSD: amt, objective: c.objective, pixelId: c.pixelId, decision })
    });
  }

  res.json({ success: true, results, balanceAfter: store.getBalance(userId) });
});

app.post('/api/roi', (req, res) => {
  const { spend, cpc = 1.5, conversionRate = 0.02, aov = 80, objective = 'WEBSITE_CLICKS' } = req.body;
  if (typeof spend !== 'number' || spend <= 0) return res.status(400).json({ error: 'Invalid spend' });
  const clicks = spend / cpc;
  const conversions = clicks * conversionRate;
  const revenue = conversions * aov;
  const score = efficiencyScore(objective, null, cpc, spend);
  const recs = recommendedObjectives(spend);
  res.json({
    estimatedConversions: Math.round(conversions),
    estimatedRevenue: Math.round(revenue),
    roas: Number((revenue / spend).toFixed(2)),
    efficiencyScore: score,
    recommendedObjectives: recs,
    affordableHint: score > 82 ? 'Excellent cost efficiency' : `Consider ${recs.join(' or ')} for better media value`
  });
});

app.post('/api/backtest', (req, res) => {
  const { budget, objective = 'WEBSITE_CLICKS' } = req.body;
  if (typeof budget !== 'number' || budget <= 0) return res.status(400).json({ error: 'Invalid budget' });
  const BENCHMARKS = {
    REACH: { cpm: 6.5 },
    WEBSITE_CLICKS: { cpm: 11, cpc: 1.2 },
    WEBSITE_CONVERSIONS: { cpm: 15, cpc: 2.5, cvr: 0.02 },
    VIDEO_VIEWS: { cpm: 8.5, cpv: 0.03 },
    ENGAGEMENTS: { cpm: 9.5, cpe: 0.4 }
  };
  const bench = BENCHMARKS[objective] || BENCHMARKS.WEBSITE_CLICKS;
  const impressions = budget / (bench.cpm / 1000);
  const clicks = bench.cpc ? budget / bench.cpc : impressions * 0.01;
  const conversions = clicks * (bench.cvr || 0.015);
  const score = efficiencyScore(objective, bench.cpm, bench.cpc, budget);
  const recs = recommendedObjectives(budget);
  res.json({
    budget,
    objective,
    estimatedImpressions: Math.round(impressions),
    estimatedClicks: Math.round(clicks),
    estimatedConversions: Math.round(conversions),
    estimatedCPA: conversions > 0 ? Number((budget / conversions).toFixed(2)) : null,
    efficiencyScore: score,
    recommendedObjectives: recs,
    affordableHint: score > 82 ? 'Strong media efficiency' : `Consider ${recs.join(' or ')} for more affordable outcomes`,
    notes: 'Based on 2026 open-market averages. Combine with 25% buffer and content checks.'
  });
});

app.get('/api/pixel-snippet', (req, res) => {
  const { pixelId = 'YOUR_PIXEL_ID' } = req.query;
  const baseCode = `<!-- X Pixel Base Code -->\n<script>\n!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');\ntwq('config','${pixelId}');\n</script>`;
  res.json({ pixelId, baseCode, note: 'Pair with Conversion API + conversion_id for dedup. Capture twclid.' });
});

app.get('/api/balance/:userId', (req, res) => {
  const { userId } = req.params;
  if (!validateUserId(userId)) return res.status(400).json({ error: 'Invalid userId' });
  const bal = store.getBalance(userId);
  res.json({
    balanceUSD: bal,
    availableForSpend: getAvailableSpend(bal),
    bufferPercent: CONFIG.BUFFER_PERCENT,
    turnoverUSD: store.getTurnover(userId)
  });
});

app.post('/api/email-webhook', (req, res) => {
  res.json({ received: true, note: 'Bot pipeline ready for alexdolbun@mail.grokbot.com / cto@unicornsmap.com' });
});

app.listen(PORT, () => {
  console.log(`X Ads MCP x402 OSS v1.7 listening on ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log(`UI: http://localhost:${PORT}/`);
  console.log(`MCP live mode: ${!!process.env.X_ADS_ACCESS_TOKEN}`);
});
