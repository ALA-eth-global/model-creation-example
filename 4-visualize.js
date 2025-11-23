/**
 * Visualize Strategy Performance Over Time
 * Saves performance data to CSV for plotting
 */

const fs = require('fs');
const path = require('path');
const config = require('./config');

function saveHistoryToCSV(strategyType = 'adaptive') {
  console.log('\n' + '='.repeat(70));
  console.log('VISUALIZING STRATEGY PERFORMANCE');
  console.log('='.repeat(70));
  
  try {
    // Load results
    const strategyDir = path.resolve(config.strategyDir);
    const resultsPath = path.join(strategyDir, `results_${strategyType}.json`);
    
    if (!fs.existsSync(resultsPath)) {
      throw new Error(`Results not found at: ${resultsPath}\nRun 'npm test' first.`);
    }
    
    console.log(`\n📂 Loading results: ${resultsPath}`);
    const resultsData = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
    
    const history = resultsData.results.history;
    
    if (!history || history.length === 0) {
      throw new Error('No history data found in results');
    }
    
    console.log(`   Found ${history.length} data points`);
    
    // Prepare CSV data
    const csvLines = [];
    
    // Header
    csvLines.push([
      'blockNumber',
      'timestamp',
      'timestampReadable',
      'price',
      'strategyNAV',
      'benchmarkNAV',
      'alpha',
      'alphaPercent',
      'strategy_lPool',
      'strategy_lFarm',
      'strategy_cashAcc',
      'benchmark_lPool',
      'benchmark_cashAcc',
      'swapCount',
      'swapVolume',
      'swapRevenue',
      'swapsExecuted',
      'swapsRejected',
      'farmingYield',
      'rebalanced',
      'rebalanceAmount',
      'theta_f_t',
      'theta_delta_t',
      'theta_b_t',
      'theta_tau_t'
    ].join(','));
    
    // Data rows
    history.forEach(h => {
      csvLines.push([
        h.blockNumber || 0,
        h.timestamp || 0,
        `"${h.timestampReadable || ''}"`,
        (h.price || 0).toFixed(6),
        (h.strategyNAV || 0).toFixed(2),
        (h.benchmarkNAV || 0).toFixed(2),
        (h.alpha || 0).toFixed(2),
        (h.alphaPercent || 0).toFixed(4),
        (h.strategy?.lPool || h.lPool || 0).toFixed(2),
        (h.strategy?.lFarm || h.lFarm || 0).toFixed(2),
        (h.strategy?.cashAcc || h.cashAcc || 0).toFixed(2),
        (h.benchmark?.lPool || 0).toFixed(2),
        (h.benchmark?.cashAcc || 0).toFixed(2),
        h.swapCount || 0,
        (h.swapVolume || 0).toFixed(2),
        (h.swapRevenue || h.swapRevenue === 0 ? h.swapRevenue : 0).toFixed(2),
        h.swapsExecuted || 0,
        h.swapsRejected || 0,
        (h.farmingYield || 0).toFixed(6),
        h.rebalanced ? 1 : 0,
        (h.rebalanceAmount || 0).toFixed(2),
        (h.theta?.f_t || 0).toFixed(6),
        (h.theta?.delta_t || 0).toFixed(4),
        (h.theta?.b_t || 0).toFixed(4),
        (h.theta?.tau_t || 0).toFixed(2)
      ].join(','));
    });
    
    // Save CSV
    const csvContent = csvLines.join('\n');
    const csvPath = path.join(strategyDir, `performance_${strategyType}.csv`);
    fs.writeFileSync(csvPath, csvContent);
    
    console.log(`\n✓ Saved performance data: ${csvPath}`);
    
    // Print summary
    const firstBlock = history[0];
    const lastBlock = history[history.length - 1];
    
    console.log('\n📊 PERFORMANCE SUMMARY:');
    console.log(`   Blocks: ${history.length}`);
    console.log(`   Start Block: ${firstBlock.blockNumber}`);
    console.log(`   End Block: ${lastBlock.blockNumber}`);
    console.log(`   Duration: ${firstBlock.timestampReadable} → ${lastBlock.timestampReadable}`);
    
    console.log('\n💰 NAV EVOLUTION:');
    console.log(`   Strategy Start: $${(firstBlock.strategyNAV || 0).toFixed(2)}`);
    console.log(`   Strategy End: $${(lastBlock.strategyNAV || 0).toFixed(2)}`);
    console.log(`   Strategy Change: $${((lastBlock.strategyNAV || 0) - (firstBlock.strategyNAV || 0)).toFixed(2)}`);
    
    console.log(`\n   Benchmark Start: $${(firstBlock.benchmarkNAV || 0).toFixed(2)}`);
    console.log(`   Benchmark End: $${(lastBlock.benchmarkNAV || 0).toFixed(2)}`);
    console.log(`   Benchmark Change: $${((lastBlock.benchmarkNAV || 0) - (firstBlock.benchmarkNAV || 0)).toFixed(2)}`);
    
    console.log(`\n   Alpha Start: $${(firstBlock.alpha || 0).toFixed(2)}`);
    console.log(`   Alpha End: $${(lastBlock.alpha || 0).toFixed(2)}`);
    console.log(`   Alpha Change: $${((lastBlock.alpha || 0) - (firstBlock.alpha || 0)).toFixed(2)}`);
    
    // Find max/min alpha
    const alphas = history.map(h => h.alpha || 0);
    const maxAlpha = Math.max(...alphas);
    const minAlpha = Math.min(...alphas);
    const maxAlphaBlock = history.find(h => (h.alpha || 0) === maxAlpha);
    const minAlphaBlock = history.find(h => (h.alpha || 0) === minAlpha);
    
    console.log('\n📈 ALPHA RANGE:');
    console.log(`   Max Alpha: $${maxAlpha.toFixed(2)} at block ${maxAlphaBlock?.blockNumber || 'N/A'}`);
    console.log(`   Min Alpha: $${minAlpha.toFixed(2)} at block ${minAlphaBlock?.blockNumber || 'N/A'}`);
    console.log(`   Range: $${(maxAlpha - minAlpha).toFixed(2)}`);
    
    // Trading stats
    const totalSwapsExecuted = history.reduce((sum, h) => sum + (h.swapsExecuted || 0), 0);
    const totalSwapsRejected = history.reduce((sum, h) => sum + (h.swapsRejected || 0), 0);
    const totalVolume = history.reduce((sum, h) => sum + (h.swapVolume || 0), 0);
    const totalRebalances = history.filter(h => h.rebalanced).length;
    
    console.log('\n⚙️  TRADING ACTIVITY:');
    console.log(`   Total Swaps Executed: ${totalSwapsExecuted}`);
    console.log(`   Total Swaps Rejected: ${totalSwapsRejected}`);
    console.log(`   Success Rate: ${totalSwapsExecuted + totalSwapsRejected > 0 ? ((totalSwapsExecuted / (totalSwapsExecuted + totalSwapsRejected)) * 100).toFixed(2) : 0}%`);
    console.log(`   Total Volume: $${totalVolume.toFixed(2)}`);
    console.log(`   Total Rebalances: ${totalRebalances}`);
    
    // Parameter stats
    const fees = history.map(h => (h.theta?.f_t || 0) * 100);
    const buffers = history.map(h => (h.theta?.b_t || 0) * 100);
    
    console.log('\n🎛️  PARAMETER RANGES:');
    console.log(`   Fee Range: ${Math.min(...fees).toFixed(2)}% - ${Math.max(...fees).toFixed(2)}%`);
    console.log(`   Avg Fee: ${(fees.reduce((a, b) => a + b, 0) / fees.length).toFixed(2)}%`);
    console.log(`   Buffer Range: ${Math.min(...buffers).toFixed(0)}% - ${Math.max(...buffers).toFixed(0)}%`);
    console.log(`   Avg Buffer: ${(buffers.reduce((a, b) => a + b, 0) / buffers.length).toFixed(0)}%`);
    
    console.log('\n✅ Visualization data saved successfully!');
    console.log('\n💡 TIP: Import the CSV into Excel, Python, or any graphing tool to visualize:');
    console.log('   - Plot strategyNAV vs benchmarkNAV over blockNumber');
    console.log('   - Plot alpha evolution over time');
    console.log('   - Compare strategy_lPool vs strategy_lFarm allocation');
    console.log('   - Analyze parameter changes (theta_f_t, theta_b_t) vs performance');
    
    return csvPath;
    
  } catch (error) {
    console.error('\n❌ ERROR VISUALIZING STRATEGY:');
    console.error(`   ${error.message}`);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  try {
    saveHistoryToCSV('adaptive');
    console.log('\n✓ Script completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Script failed:', error.message);
    process.exit(1);
  }
}

module.exports = { saveHistoryToCSV };

