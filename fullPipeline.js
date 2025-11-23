/**
 * Full Pipeline Example
 * Runs: Fetch → Generate → Test for all strategy types
 */

const { fetchPoolData } = require('./1-fetchData');
const { generateStrategy } = require('./2-generateStrategy');
const { testStrategy } = require('./3-testStrategy');
const { saveHistoryToCSV } = require('./4-visualize');
const config = require('./config');

async function runFullPipeline() {
  console.log('\n' + '█'.repeat(70));
  console.log('█  ALA ML AGENT - ADAPTIVE STRATEGY PIPELINE                        █');
  console.log('█  Autonomous Liquidity Agent Strategy Generator & Tester          █');
  console.log('█'.repeat(70));
  
  const startTime = Date.now();
  
  try {
    // Step 1: Fetch Data
    console.log('\n[1/3] Fetching data...');
    await fetchPoolData(config.tokenAddress);
    
    // Step 2: Generate adaptive strategy
    console.log('\n[2/3] Generating adaptive strategy...');
    await generateStrategy('adaptive');
    
    // Step 3: Test strategy
    console.log('\n[3/3] Testing strategy...');
    const result = await testStrategy('adaptive');
    
    // Step 4: Generate visualization data
    console.log('\n[4/4] Generating visualization data...');
    saveHistoryToCSV('adaptive');
    
    // Final summary
    console.log('\n\n' + '█'.repeat(70));
    console.log('█  FINAL RESULTS                                                   █');
    console.log('█'.repeat(70));
    
    console.log('\n🎯 STRATEGY PERFORMANCE:');
    console.log(`   Type: ADAPTIVE`);
    console.log(`   Alpha: $${result.summary.alpha.toFixed(2)} (${result.summary.alphaPercent.toFixed(3)}%)`);
    console.log(`   Strategy NAV: $${result.summary.strategyNAV.toFixed(2)}`);
    console.log(`   Benchmark NAV: $${result.summary.benchmarkNAV.toFixed(2)}`);
    
    const status = result.summary.alpha > 0 ? '✅ PROFITABLE' : 
                   result.summary.alpha > -1000 ? '⚠️  MARGINAL' : 
                   '❌ UNDERPERFORMS';
    
    console.log('\n' + '█'.repeat(70));
    console.log(`   STATUS: ${status}`);
    console.log('█'.repeat(70));
    
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n⏱️  Total time: ${elapsed}s`);
    console.log('\n✅ PIPELINE COMPLETE!\n');
    
  } catch (error) {
    console.error('\n❌ PIPELINE FAILED:');
    console.error(`   ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  runFullPipeline()
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { runFullPipeline };

