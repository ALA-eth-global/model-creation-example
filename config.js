/**
 * Configuration for ML Agent
 */

const config = {
  // API URLs
  dataApiUrl: process.env.DATA_API_URL || 'http://localhost:3000',
  backtesterApiUrl: process.env.BACKTESTER_API_URL || 'http://localhost:3001',
  
  // Token to analyze
  tokenAddress: process.env.TOKEN_ADDRESS || '0xdd3B11eF34cd511a2DA159034a05fcb94D806686',
  
  // Data storage
  dataDir: './model/data',
  strategyDir: './model/strategies',
  
  // Strategy parameters
  initialCapital: 100000, // $100k
  days: 1, // Last 30 days of data for training
  
  // Timeouts
  fetchTimeout: 600000,  // 10 minutes for data fetching (30 days = more data)
  backtestTimeout: 300000 // 5 minutes for backtesting (30 days = more blocks)
};

module.exports = config;

