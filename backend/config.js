require('dotenv').config();

module.exports = {
  CONFIG: {
    PORT: Number(process.env.PORT) || 3000,
    FEE_THRESHOLD_USD: Number(process.env.FEE_THRESHOLD_USD) || 1_000_000,
    FEE_PERCENTAGE: Number(process.env.FEE_PERCENTAGE) || 0.001,
    FEE_ADDRESS: process.env.FEE_ADDRESS || '0xYourStablecoinAddressHere',
    X_ADS_MCP_URL: process.env.X_ADS_MCP_URL || 'https://ads-api.x.com/mcp',
    BUFFER_PERCENT: Number(process.env.BUFFER_PERCENT) || 0.25,
    MIN_CAMPAIGN_USD: Number(process.env.MIN_CAMPAIGN_USD) || 50,
  }
};
