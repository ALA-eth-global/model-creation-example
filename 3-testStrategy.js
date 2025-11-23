/**
 * Step 3: Test strategy by sending it to the backtester
 * Only supports ADAPTIVE strategy
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const config = require('./config');

async function testStrategy(strategyType = 'adaptive') {
  console.log('\n' + '='.repeat(70));
  console.log('STEP 3: TESTING ADAPTIVE STRATEGY WITH BACKTESTER');
  console.log('='.repeat(70));
  
  // Force adaptive strategy
  if (strategyType !== 'adaptive') {
    console.log(`\n⚠️  Only 'adaptive' strategy is supported. Using adaptive...`);
    strategyType = 'adaptive';
  }
  
  try {
    // Load strategy
    const strategyDir = path.resolve(config.strategyDir);
    const strategyPath = path.join(strategyDir, `strategy_adaptive.json`);
    
    if (!fs.existsSync(strategyPath)) {
      throw new Error(`Strategy not found at: ${strategyPath}\nRun 'npm run train' first.`);
    }
    
    console.log(`\n📂 Loading strategy: ${strategyPath}`);
    const strategy = JSON.parse(fs.readFileSync(strategyPath, 'utf-8'));
    
    console.log(`   Strategy Type: ${strategy.type}`);
    console.log(`   Token: ${strategy.tokenAddress}`);
    let controlsToUse = strategy.controls.map(ctrl => ({ ...ctrl }));
    console.log(`   Control Vectors: ${controlsToUse.length}`);
    console.log(`   Generated: ${new Date(strategy.generatedAt).toLocaleString()}`);
    
    // Prepare backtest request
    const sendBacktestRequest = async (controlsPayload) => {
      console.log(`\n🚀 Sending strategy to backtester: ${config.backtesterApiUrl}`);
      console.log(`   Initial Capital: $${config.initialCapital.toLocaleString()}`);
      console.log(`   Period: ${config.days} days`);
      console.log(`   Control Vectors: ${controlsPayload.length}`);
      
      return axios.post(
        `${config.backtesterApiUrl}/backtest`,
        {
          tokenAddress: strategy.tokenAddress,
          controls: controlsPayload,
          initialCapital: config.initialCapital,
          days: config.days
        },
        {
          timeout: config.backtestTimeout
        }
      );
    };
    
    let response;
    try {
      response = await sendBacktestRequest(controlsToUse);
    } catch (error) {
      const adjusted = tryAdjustControlsLength(error, controlsToUse);
      if (!adjusted) {
        throw error;
      }
      
      controlsToUse = adjusted;
      console.log(`\n🔁 Retrying with ${controlsToUse.length} control vectors to match available blocks...`);
      response = await sendBacktestRequest(controlsToUse);
    }
    
    const { results, summary } = response.data;
    
    console.log('\n✅ BACKTEST COMPLETE!\n');
    
    // Display results
    console.log('🎯 ALPHA GENERATION:');
    console.log(`   Alpha (Absolute): $${summary.alpha.toFixed(2)}`);
    console.log(`   Alpha (Percent): ${summary.alphaPercent.toFixed(3)}%`);
    console.log(`   Strategy NAV: $${summary.strategyNAV.toFixed(2)}`);
    console.log(`   Benchmark NAV: $${summary.benchmarkNAV.toFixed(2)}`);
    
    console.log('\n💰 STRATEGY BREAKDOWN:');
    console.log(`   Pool Value: $${results.breakdown.lPool.toFixed(2)}`);
    console.log(`   Farming Value (Aave): $${results.breakdown.lFarm.toFixed(2)}`);
    console.log(`   Cash Accumulated: $${results.breakdown.cashAcc.toFixed(2)}`);
    
    console.log('\n📊 CUMULATIVE REVENUE:');
    console.log(`   Trading Fees: $${results.metrics.totalSwapRevenue.toFixed(2)}`);
    console.log(`   Yield (Aave): $${results.metrics.totalFarmingRevenue.toFixed(2)}`);
    console.log(`   Gas Costs: -$${results.metrics.totalGasCosts.toFixed(2)}`);
    console.log(`   Net Profit: $${(results.metrics.totalSwapRevenue + results.metrics.totalFarmingRevenue - results.metrics.totalGasCosts).toFixed(2)}`);
    
    console.log('\n⚙️  OPERATIONS:');
    console.log(`   Hook Updates: ${results.metrics.hookUpdateCount || 0}`);
    console.log(`   Rebalances: ${results.metrics.rebalanceCount || 0}`);
    console.log(`   Emergency Fetches: ${results.metrics.emergencyWithdrawCount || 0}`);
    console.log(`   Successful Swaps: ${results.metrics.totalSwapsExecuted}`);
    console.log(`   Rejected Swaps: ${results.metrics.totalSwapsRejected || (results.metrics.totalSwapsAttempted - results.metrics.totalSwapsExecuted)}`);
    console.log(`   Routing Success Rate: ${results.metrics.routingSuccessRate.toFixed(2)}%`);
    
    console.log('\n📈 EFFICIENCY METRICS:');
    console.log(`   Gas Efficiency: ${results.metrics.gasEfficiency.toFixed(2)}x`);
    console.log(`   Avg Revenue per Swap: $${results.metrics.avgRevenuePerSwap.toFixed(2)}`);
    
    // Show price deviation statistics if available
    if (results.metrics.avgDeviation !== undefined) {
      console.log('\n🔍 PRICE DEVIATION DEBUG:');
      console.log(`   Average Deviation: ${(results.metrics.avgDeviation * 100).toFixed(4)}%`);
      console.log(`   Min Deviation: ${(results.metrics.minDeviation * 100).toFixed(4)}%`);
      console.log(`   Max Deviation: ${(results.metrics.maxDeviation * 100).toFixed(4)}%`);
    }
    
    console.log('\n🏦 BENCHMARK BREAKDOWN:');
    console.log(`   Benchmark NAV: $${summary.benchmarkNAV.toFixed(2)}`);
    console.log(`   Initial Capital: $${(summary.initialCapital || config.initialCapital).toFixed(2)}`);
    console.log(`   Benchmark Gain: $${(summary.benchmarkNAV - (summary.initialCapital || config.initialCapital)).toFixed(2)}`);
    console.log(`   Strategy Gain: $${(summary.strategyNAV - (summary.initialCapital || config.initialCapital)).toFixed(2)}`);
    
    // Save results
    const resultsPath = path.join(strategyDir, `results_adaptive.json`);
    const resultsData = {
      strategy: 'adaptive',
      tokenAddress: strategy.tokenAddress,
      testedAt: new Date().toISOString(),
      summary,
      results
    };
    fs.writeFileSync(resultsPath, JSON.stringify(resultsData, null, 2));
    console.log(`\n✓ Saved results: ${resultsPath}`);
    
    // Determine if strategy is profitable
    console.log('\n' + '='.repeat(70));
    if (summary.alpha > 0) {
      console.log('✅ STRATEGY IS PROFITABLE! Alpha > 0');
    } else if (summary.alpha > -1000) {
      console.log('⚠️  STRATEGY IS MARGINAL (Alpha near zero)');
    } else {
      console.log('❌ STRATEGY UNDERPERFORMS BENCHMARK');
    }
    console.log('='.repeat(70));
    
    return resultsData;
    
  } catch (error) {
    console.error('\n❌ ERROR TESTING STRATEGY:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data?.error || error.response.statusText}`);
      if (error.response.data?.details) {
        console.error(`   Details: ${error.response.data.details}`);
      }
    } else {
      console.error(`   ${error.message}`);
    }
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  testStrategy('adaptive')
    .then(() => {
      console.log('\n✓ Script completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n✗ Script failed:', error.message);
      process.exit(1);
    });
}

module.exports = { testStrategy };

/**
 * Attempt to parse block length mismatch errors and adjust controls accordingly.
 * Returns a new controls array if adjustment is possible, otherwise null.
 */
function tryAdjustControlsLength(error, controls) {
  const message = error?.response?.data?.error
    || error?.response?.data?.message
    || error?.message
    || '';
  
  const match = /Controls length \((\d+)\) must match blocks length \((\d+)\)/.exec(message);
  if (!match) {
    return null;
  }
  
  const requiredLength = parseInt(match[2], 10);
  if (!Number.isFinite(requiredLength) || requiredLength <= 0) {
    return null;
  }
  
  if (controls.length === requiredLength) {
    return null;
  }
  
  console.log(`\n⚠️  Backtester expects ${requiredLength} blocks (received ${controls.length}). Adjusting controls...`);
  return adjustControlsLength(controls, requiredLength);
}

/**
 * Trim or pad controls to match the required length.
 * If padding is needed, repeats the last control vector.
 */
function adjustControlsLength(controls, targetLength) {
  const cloned = controls.map(ctrl => ({ ...ctrl }));
  
  if (cloned.length > targetLength) {
    return cloned.slice(0, targetLength);
  }
  
  if (cloned.length === targetLength) {
    return cloned;
  }
  
  const fallbackControl = cloned[cloned.length - 1] || {
    f_t: 0.003,
    delta_t: 1.0,
    b_t: 0.1,
    tau_t: 1000
  };
  
  const padded = [...cloned];
  while (padded.length < targetLength) {
    padded.push({ ...fallbackControl });
  }
  
  return padded;
}

