const FX_RATES = {
  USD: 1, EUR: 1.08, GBP: 1.27, CHF: 1.13, ZCHF: 1.13,
  USDC: 1, USDT: 1, EURC: 1.08, CAD: 0.73, AUD: 0.65,
  JPY: 0.0067, SEK: 0.095, NOK: 0.093, DKK: 0.145,
  PLN: 0.25, CZK: 0.043, HUF: 0.0027, MXN: 0.05,
  BRL: 0.18, INR: 0.012, SGD: 0.74, HKD: 0.13, KRW: 0.00072
};

async function convertToUSD(amount, currency) {
  const cur = (currency || 'USD').toUpperCase();
  const rate = FX_RATES[cur];
  if (!rate) throw new Error(`Unsupported currency: ${cur}`);
  return { usd: amount * rate, rate };
}

function getAvailableSpend(balance) {
  const { CONFIG } = require('./config');
  return Math.max(0, balance / (1 + CONFIG.BUFFER_PERCENT));
}

module.exports = { convertToUSD, getAvailableSpend };
