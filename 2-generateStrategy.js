/**
 * Step 2: Generate strategy (theta for each block) based on data
 * This is where the ML/AI logic would go
 */

const fs = require('fs');
const path = require('path');
const config = require('./config');

/**
 * Parse CSV file into array of objects
 */
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',');
  const rows = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx];
    });
    rows.push(row);
  }
  
  return rows;
}

/**
 * Group swaps by block (we need one θ per block)
 */
function groupSwapsByBlock(swaps) {
  const blockMap = new Map();
  
  swaps.forEach(swap => {
    const blockNumber = parseInt(swap.block_number);
    if (!blockMap.has(blockNumber)) {
      blockMap.set(blockNumber, []);
    }
    blockMap.get(blockNumber).push(swap);
  });
  
  // Return array of blocks with their swaps
  return Array.from(blockMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([blockNumber, swaps]) => ({
      blockNumber,
      timestamp: swaps[0].timestamp, // Use first swap's timestamp
      swaps
    }));
}

/**
 * Adaptive Strategy Generator
 * Changes based on volatility and trading activity
 */
function generateAdaptiveStrategy(blocks) {
  console.log('   Strategy: ADAPTIVE (Pool-Light, Benchmark-Friendly)');
  console.log('   - Keep only 10% liquidity in pool (rest farms)');
  console.log('   - Fees stay tightly around Uniswap default (0.30%)');
  console.log('   - Delta stays ~100% (no spread / subsidies)');
  console.log('   - Goal: track benchmark behaviour while freeing idle capital');
  
  const controls = [];
  
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    
    // Calculate local volatility using window of blocks
    const windowSize = 10;
    const start = Math.max(0, i - windowSize);
    const window = blocks.slice(start, i + 1);
    
    // Get all swaps from window to calculate volatility
    const windowSwaps = window.flatMap(b => b.swaps);
    
    // Calculate price volatility
    const prices = windowSwaps.map(s => parseFloat(s.price_usd) || 1);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const variance = prices.reduce((sum, p) => sum + Math.pow(p - avgPrice, 2), 0) / prices.length;
    const volatility = Math.sqrt(variance) / avgPrice;
    
    // Calculate total volume in this block
    const blockVolume = block.swaps.reduce((sum, s) => sum + (parseFloat(s.amount_usd) || 0), 0);
    
    // Count swaps in block (trading activity)
    const swapCount = block.swaps.length;
    
    // Baseline targets: 10% pool, fees near 0.3%, delta ~1.0
    let fee = 0.003;     // 0.30%
    let buffer = 0.10;   // 10% pool, 90% farm
    let delta = 1.0;     // 100% returned (no spread)
    let threshold = 1000;
    
    // Slight fee adjustments to respond to volatility while staying near default
    if (volatility > 0.10) {
      fee = Math.min(0.0036, fee + 0.0006); // up to 0.36%
      threshold = 1500;
    } else if (volatility < 0.02) {
      fee = Math.max(0.0027, fee - 0.0003); // down to 0.27%
      threshold = 750;
    }
    
    // Keep delta locked at ~100%, allow tiny discount for extreme volatility
    if (volatility > 0.15) {
      delta = 0.999; // 0.1% spread capture on very volatile windows
    }
    
    // Maintain pool buffer at 10%, but if volume spikes massively leave a bit more
    if (blockVolume > 250000) {
      buffer = 0.12; // still close to 10% but extra cushion for whale trades
    }
    
    controls.push({
      blockNumber: block.blockNumber,
      timestamp: block.timestamp,
      f_t: fee,
      delta_t: delta,
      b_t: buffer,
      tau_t: threshold
    });
  }
  
  return controls;
}

/**
 * Main strategy generation function
 * Only supports ADAPTIVE strategy
 */
async function generateStrategy(strategyType = 'adaptive') {
  console.log('\n' + '='.repeat(70));
  console.log('STEP 2: GENERATING ADAPTIVE STRATEGY');
  console.log('='.repeat(70));
  
  // Force adaptive strategy
  if (strategyType !== 'adaptive') {
    console.log(`\n⚠️  Only 'adaptive' strategy is supported. Using adaptive...`);
    strategyType = 'adaptive';
  }
  
  try {
    // Load data
    const dataDir = path.resolve(config.dataDir);
    const swapsPath = path.join(dataDir, 'swaps.csv');
    
    if (!fs.existsSync(swapsPath)) {
      throw new Error(`Swaps data not found at: ${swapsPath}\nRun 'npm run fetch' first.`);
    }
    
    console.log(`\n📊 Loading data from: ${dataDir}`);
    const swaps = parseCSV(swapsPath);
    console.log(`   Loaded ${swaps.length} swaps`);
    
    if (swaps.length === 0) {
      throw new Error('No swaps found in data');
    }
    
    // Group swaps by block (backtester needs one θ per block)
    console.log(`\n📦 Grouping swaps by block...`);
    const blocks = groupSwapsByBlock(swaps);
    console.log(`   Found ${blocks.length} unique blocks`);
    console.log(`   Avg swaps per block: ${(swaps.length / blocks.length).toFixed(1)}`);
    
    // Generate adaptive strategy
    console.log(`\n🤖 Generating ADAPTIVE strategy...`);
    const controls = generateAdaptiveStrategy(blocks);
    console.log(`   Generated ${controls.length} control vectors (θ) - ONE PER BLOCK`);
    
    // Create strategies directory
    const strategyDir = path.resolve(config.strategyDir);
    if (!fs.existsSync(strategyDir)) {
      fs.mkdirSync(strategyDir, { recursive: true });
    }
    
    // Save strategy
    const metadata = JSON.parse(fs.readFileSync(path.join(dataDir, 'metadata.json'), 'utf-8'));
    const strategy = {
      type: 'adaptive',
      tokenAddress: metadata.tokenAddress,
      generatedAt: new Date().toISOString(),
      dataFetchedAt: metadata.fetchedAt,
      totalSwaps: swaps.length,
      blockCount: controls.length,
      controls: controls
    };
    
    const strategyPath = path.join(strategyDir, `strategy_adaptive.json`);
    fs.writeFileSync(strategyPath, JSON.stringify(strategy, null, 2));
    console.log(`\n✓ Saved strategy: ${strategyPath}`);
    
    // Print summary statistics
    const fees = controls.map(c => c.f_t);
    const buffers = controls.map(c => c.b_t);
    const deltas = controls.map(c => c.delta_t);
    
    console.log('\n📈 STRATEGY STATISTICS:');
    console.log(`   Fee Range: ${(Math.min(...fees) * 100).toFixed(2)}% - ${(Math.max(...fees) * 100).toFixed(2)}%`);
    console.log(`   Avg Fee: ${(fees.reduce((a, b) => a + b, 0) / fees.length * 100).toFixed(2)}%`);
    console.log(`   Buffer Range: ${(Math.min(...buffers) * 100).toFixed(0)}% - ${(Math.max(...buffers) * 100).toFixed(0)}%`);
    console.log(`   Avg Buffer: ${(buffers.reduce((a, b) => a + b, 0) / buffers.length * 100).toFixed(0)}%`);
    console.log(`   Delta Range: ${(Math.min(...deltas) * 100).toFixed(1)}% - ${(Math.max(...deltas) * 100).toFixed(1)}%`);
    
    console.log('\n✅ STRATEGY GENERATION COMPLETE!');
    return strategy;
    
  } catch (error) {
    console.error('\n❌ ERROR GENERATING STRATEGY:');
    console.error(`   ${error.message}`);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  generateStrategy('adaptive')
    .then(() => {
      console.log('\n✓ Script completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n✗ Script failed:', error.message);
      process.exit(1);
    });
}

module.exports = { generateStrategy };

