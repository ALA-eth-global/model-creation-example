# 🤖 ALA Model Creation Example

<div align="center">

**Complete Pipeline for Creating & Testing Autonomous Liquidity Agent Strategies**

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

*From data fetching to strategy generation to backtesting - a complete ML workflow*

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Quick Start](#-quick-start)
- [Pipeline Architecture](#-pipeline-architecture)
- [Step-by-Step Guide](#-step-by-step-guide)
- [Strategy Types](#-strategy-types)
- [Configuration](#-configuration)
- [Output Files](#-output-files)
- [Examples](#-examples)
- [Integration](#-integration)

---

## 🎯 Overview

The **ALA Model Creation Example** provides a complete end-to-end pipeline for creating and testing autonomous liquidity agent strategies. This repository demonstrates how to:

1. 📥 **Fetch** historical pool data from the ALA Data Service
2. 🧠 **Generate** adaptive strategies using ML/AI techniques
3. 🧪 **Test** strategies against the ALA Backtesting Engine
4. 📊 **Visualize** results with charts and analytics

### What You'll Build

- **Adaptive Strategies**: Strategies that adjust parameters based on market conditions
- **Control Vectors**: Per-block control parameters (θ_t) for Uniswap V4 hooks
- **Performance Metrics**: Alpha generation, NAV tracking, and comprehensive analytics

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔄 **Full Pipeline** | Automated workflow from data to results |
| 📊 **Data Integration** | Seamless connection with ALA Data Service |
| 🧠 **Strategy Generation** | Multiple strategy types (adaptive, conservative, aggressive) |
| 🧪 **Backtesting** | Integration with ALA Backtesting Engine |
| 📈 **Visualization** | CSV exports for charts and analysis |
| 🎯 **Alpha Calculation** | Performance metrics according to evaluation framework |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Python 3.8+** (for visualization scripts)
- **ALA Data Service** running (see [data](../data) repository)
- **ALA Backtesting Engine** running (see [testing](../testing) repository)

### Installation

```bash
# Clone the repository
git clone https://github.com/ALA-eth-global/model-creation-example.git
cd model-creation-example

# Install dependencies
npm install

# Install Python dependencies (for visualization)
pip install matplotlib pandas numpy
```

### Run Full Pipeline

```bash
# Run the complete pipeline
npm run pipeline

# Or use the start script
npm start
```

This will:
1. ✅ Fetch historical data
2. ✅ Generate adaptive strategy
3. ✅ Test strategy performance
4. ✅ Export visualization data

---

## 🏗️ Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ALA Model Creation Pipeline                │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Step 1:     │    │  Step 2:     │    │  Step 3:     │
│  Fetch Data  │───▶│  Generate    │───▶│  Test        │
│              │    │  Strategy    │    │  Strategy    │
└──────────────┘    └──────────────┘    └──────────────┘
        │                   │                   │
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  ALA Data    │    │  Strategy    │    │  ALA         │
│  Service      │    │  Generator   │    │  Backtester  │
└──────────────┘    └──────────────┘    └──────────────┘
                            │
                            ▼
                   ┌──────────────┐
                   │  Step 4:     │
                   │  Visualize   │
                   └──────────────┘
```

### Data Flow

1. **Fetch**: Token Address → ALA Data Service → CSV Files
2. **Generate**: CSV Data → Strategy Logic → Control Vectors (θ_t)
3. **Test**: Control Vectors → ALA Backtester → Performance Metrics
4. **Visualize**: Results → CSV Export → Charts

---

## 📝 Step-by-Step Guide

### Step 1: Fetch Data

Fetch historical pool data from the ALA Data Service.

```bash
npm run fetch
```

**What it does:**
- Connects to ALA Data Service API
- Downloads historical pool data (swaps, LP actions, pool stats)
- Extracts CSV files to local `data/` directory
- Saves metadata for reference

**Output:**
```
data/
├── swaps.csv
├── lp_actions.csv
├── pool_stats.csv
├── positions.csv
├── collects.csv
├── ticks.csv
└── metadata.json
```

---

### Step 2: Generate Strategy

Generate control vectors (θ_t) for each block based on market data.

```bash
npm run train
```

**What it does:**
- Reads historical data from CSV files
- Analyzes market conditions (volume, volatility, price trends)
- Generates per-block control vectors:
  - `f_dyn_t`: Dynamic fee
  - `delta_t`: Delta parameter
  - `b_t`: Pool buffer (capital allocation)
  - `tau_t`: Rebalance threshold
- Saves strategy to `strategies/` directory

**Strategy Types:**
- **Adaptive**: Adjusts parameters based on market conditions
- **Conservative**: Lower fees, higher buffer, less rebalancing
- **Aggressive**: Higher fees, lower buffer, more active management

**Output:**
```
strategies/
└── adaptive_strategy.json
```

---

### Step 3: Test Strategy

Test the generated strategy against the ALA Backtesting Engine.

```bash
npm run test
```

**What it does:**
- Sends control vectors to ALA Backtesting Engine
- Runs probabilistic simulation
- Calculates Alpha: `α = (NAV_strat(T) - NAV_bench(T)) / NAV_bench(T)`
- Returns comprehensive performance metrics

**Output:**
- Console summary with Alpha, NAVs, and metrics
- Detailed results JSON file

---

### Step 4: Visualize

Generate visualization data for charts and analysis.

```bash
npm run visualize
```

**What it does:**
- Exports backtest history to CSV
- Prepares data for plotting
- Generates time-series data for:
  - NAV evolution
  - Alpha over time
  - Capital allocation
  - Revenue breakdown

**Output:**
```
visualizations/
└── adaptive_history.csv
```

**Python Visualization:**
```bash
python plot_example.py
```

---

## 🎯 Strategy Types

### Adaptive Strategy

**Description:** Adjusts parameters dynamically based on market conditions.

**Logic:**
- **High Volume** → Increase fees (`f_dyn_t`)
- **High Volatility** → Increase buffer (`b_t`)
- **Price Trends** → Adjust delta (`delta_t`)
- **Capital Efficiency** → Optimize rebalance threshold (`tau_t`)

**Use Case:** General-purpose strategy for most market conditions

---

### Conservative Strategy

**Description:** Lower risk, stable parameters.

**Characteristics:**
- Lower dynamic fees
- Higher pool buffer (more capital in pool)
- Less frequent rebalancing
- Minimal spread capture

**Use Case:** Stable markets, risk-averse scenarios

---

### Aggressive Strategy

**Description:** Higher risk, active management.

**Characteristics:**
- Higher dynamic fees
- Lower pool buffer (more capital in farming)
- Frequent rebalancing
- Maximum spread capture

**Use Case:** Volatile markets, high-growth scenarios

---

## ⚙️ Configuration

Edit `config.js` to customize the pipeline:

```javascript
module.exports = {
  // Data Service Configuration
  dataApiUrl: 'http://localhost:3000',
  
  // Token Configuration
  tokenAddress: '0xdd3B11eF34cd511a2DA159034a05fcb94D806686',
  days: 7,  // Historical data period
  
  // Backtesting Configuration
  backtestApiUrl: 'http://localhost:3001',
  initialCapital: 100000,  // Starting capital in USD
  
  // Directories
  dataDir: './data',
  strategiesDir: './strategies',
  visualizationsDir: './visualizations',
  
  // Timeouts
  fetchTimeout: 60000,  // 60 seconds
  backtestTimeout: 120000  // 120 seconds
};
```

### Environment Variables

Create a `.env` file (optional):

```bash
DATA_API_URL=http://localhost:3000
BACKTEST_API_URL=http://localhost:3001
TOKEN_ADDRESS=0xdd3B11eF34cd511a2DA159034a05fcb94D806686
INITIAL_CAPITAL=100000
DAYS=7
```

---

## 📊 Output Files

### Strategy File (`strategies/adaptive_strategy.json`)

```json
{
  "strategy_type": "adaptive",
  "token_address": "0x...",
  "generated_at": "2025-11-22T...",
  "blocks": 1234,
  "controls": [
    {
      "block_number": 12345,
      "f_dyn_t": 0.005,
      "delta_t": 0.99,
      "b_t": 0.5,
      "tau_t": 1000
    },
    ...
  ]
}
```

### Results File (`results/adaptive_results.json`)

```json
{
  "summary": {
    "alpha": 0.015,
    "alphaPercent": 1.5,
    "alphaAbsolute": 1500.00,
    "strategyNAV": 101500.00,
    "benchmarkNAV": 100000.00
  },
  "metrics": {
    "routingSuccessRate": 85.5,
    "totalRevenue": 2500.00,
    "totalGasCosts": 50.00
  }
}
```

### Visualization CSV (`visualizations/adaptive_history.csv`)

| block_number | timestamp | strategyNAV | benchmarkNAV | alpha | alphaPercent |
|--------------|-----------|-------------|--------------|-------|--------------|
| 12345 | 1700000000 | 100500.00 | 100000.00 | 0.005 | 0.5 |
| 12346 | 1700000012 | 100750.00 | 100050.00 | 0.007 | 0.7 |
| ... | ... | ... | ... | ... | ... |

---

## 💻 Examples

### Run Individual Steps

```bash
# Step 1: Fetch data only
npm run fetch

# Step 2: Generate strategy only
npm run train

# Step 3: Test strategy only
npm run test

# Step 4: Visualize only
npm run visualize
```

### Run Full Pipeline

```bash
# Complete workflow
npm run pipeline
```

### Python Visualization

```bash
# Generate plots from CSV data
python plot_example.py
```

**Output:** Generates charts showing:
- NAV evolution over time
- Alpha generation
- Capital allocation breakdown
- Revenue streams

---

## 🔗 Integration

### With ALA Data Service

The pipeline automatically connects to the ALA Data Service to fetch historical data:

```javascript
// In 1-fetchData.js
const response = await axios.get(
  `${config.dataApiUrl}/api/pool-data`,
  {
    params: { 
      tokenAddress,
      days: config.days
    }
  }
);
```

### With ALA Backtesting Engine

The pipeline sends control vectors to the backtesting engine:

```javascript
// In 3-testStrategy.js
const response = await axios.post(
  `${config.backtestApiUrl}/backtest`,
  {
    tokenAddress: config.tokenAddress,
    controls: strategy.controls,
    initialCapital: config.initialCapital,
    days: config.days
  }
);
```

---

## 📚 Strategy Generation Logic

### Adaptive Strategy Algorithm

The adaptive strategy analyzes market conditions and adjusts parameters:

1. **Volume Analysis**
   - High volume → Increase `f_dyn_t` (capture more fees)
   - Low volume → Decrease `f_dyn_t` (maintain competitiveness)

2. **Volatility Analysis**
   - High volatility → Increase `b_t` (more capital in pool)
   - Low volatility → Decrease `b_t` (more capital in farming)

3. **Price Trend Analysis**
   - Trending market → Adjust `delta_t` (capture spread)
   - Range-bound → Neutral `delta_t`

4. **Capital Efficiency**
   - Optimize `tau_t` based on gas costs vs. rebalance benefits

---

## 🎓 Use Cases

### 1. Strategy Development

Develop and test new liquidity provision strategies:

```bash
# 1. Fetch market data
npm run fetch

# 2. Modify strategy generation logic in 2-generateStrategy.js
# 3. Generate your custom strategy
npm run train

# 4. Test performance
npm run test
```

### 2. Parameter Optimization

Test different parameter combinations:

```javascript
// Modify config.js
const strategies = [
  { f_dyn_t: 0.003, delta_t: 1.0, b_t: 0.8, tau_t: 5000 },  // Conservative
  { f_dyn_t: 0.005, delta_t: 0.99, b_t: 0.5, tau_t: 1000 }, // Adaptive
  { f_dyn_t: 0.01, delta_t: 0.98, b_t: 0.2, tau_t: 500 }    // Aggressive
];
```

### 3. Market Analysis

Analyze historical performance across different market conditions:

```bash
# Fetch data for different periods
# Modify config.js: days = 7, 14, 30
npm run pipeline
```

---

## 🐛 Troubleshooting

### Data Service Not Available

**Error:** `ECONNREFUSED` or timeout

**Solution:**
- Ensure ALA Data Service is running on `http://localhost:3000`
- Check `config.js` has correct `dataApiUrl`
- Verify network connectivity

### Backtesting Engine Not Available

**Error:** `ECONNREFUSED` or timeout

**Solution:**
- Ensure ALA Backtesting Engine is running on `http://localhost:3001`
- Check `config.js` has correct `backtestApiUrl`
- Verify the engine is accepting requests

### No Data Files

**Error:** `Cannot read CSV files`

**Solution:**
- Run `npm run fetch` first to download data
- Check `data/` directory exists and contains CSV files
- Verify token address is correct

### Strategy Generation Fails

**Error:** `Invalid data format`

**Solution:**
- Ensure CSV files are properly formatted
- Check that data files contain expected columns
- Verify block numbers are sequential

---

## 📖 Resources

### Related Repositories

- **[ALA Data Service](../data)**: Historical data API
- **[ALA Backtesting Engine](../testing)**: Strategy evaluation framework
- **[ALA Frontend](../frontend)**: Web interface

### Documentation

- [ALA Evaluation Framework](../../frontend/public/ALA_hackathon%20(3).pdf): Mathematical framework
- [Uniswap V3 Documentation](https://docs.uniswap.org/): Protocol details
- [The Graph Documentation](https://thegraph.com/docs/): Data queries

---

## 📝 Scripts Reference

| Script | Command | Description |
|--------|---------|-------------|
| **Fetch Data** | `npm run fetch` | Download historical data |
| **Generate Strategy** | `npm run train` | Create control vectors |
| **Test Strategy** | `npm run test` | Run backtest |
| **Visualize** | `npm run visualize` | Export visualization data |
| **Full Pipeline** | `npm run pipeline` | Run all steps |
| **Start** | `npm start` | Alias for pipeline |

---

## 🤝 Contributing

This is part of the **ALA (Autonomous Liquidity Agents)** project. For contributions, please see the main repository.

---

## 📄 License

ISC License - see LICENSE file for details

---

<div align="center">

**Built with ❤️ for the DeFi community**

[ALA Project](https://github.com/ALA-eth-global) • [Documentation](https://github.com/ALA-eth-global) • [Report Issue](https://github.com/ALA-eth-global/model-creation-example/issues)

</div>

