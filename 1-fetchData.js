/**
 * Step 1: Fetch data from main API and save to local storage
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const config = require('./config');

async function fetchPoolData(tokenAddress) {
  console.log('\n' + '='.repeat(70));
  console.log('STEP 1: FETCHING DATA FROM MAIN API');
  console.log('='.repeat(70));
  
  console.log(`\n📡 Fetching data for token: ${tokenAddress}`);
  console.log(`   API: ${config.dataApiUrl}`);
  console.log(`   Period: Last ${config.days} days`);
  
  try {
    // Create data directory if it doesn't exist
    const dataDir = path.resolve(config.dataDir);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log(`✓ Created data directory: ${dataDir}`);
    }
    
    // Fetch pool data
    console.log('\n⏳ Requesting pool data...');
    const response = await axios.get(
      `${config.dataApiUrl}/api/pool-data`,
      {
        params: { 
          tokenAddress,
          days: config.days  // ← AGREGADO: Pasar el parámetro days
        },
        responseType: 'arraybuffer',
        timeout: config.fetchTimeout
      }
    );
    
    // Save ZIP file
    const zipPath = path.join(dataDir, `${tokenAddress}_data.zip`);
    fs.writeFileSync(zipPath, response.data);
    console.log(`✓ Saved ZIP file: ${zipPath}`);
    
    // Extract ZIP
    const zip = new AdmZip(zipPath);
    zip.extractAllTo(dataDir, true);
    console.log(`✓ Extracted ZIP contents to: ${dataDir}`);
    
    // List extracted files
    const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.csv'));
    console.log('\n📊 Extracted CSV files:');
    files.forEach(file => {
      const filePath = path.join(dataDir, file);
      const stats = fs.statSync(filePath);
      const lines = fs.readFileSync(filePath, 'utf-8').split('\n').length - 1;
      console.log(`   - ${file}: ${lines} rows (${(stats.size / 1024).toFixed(2)} KB)`);
    });
    
    // Save metadata
    const metadata = {
      tokenAddress,
      days: config.days,
      fetchedAt: new Date().toISOString(),
      files: files,
      zipPath: zipPath
    };
    
    const metadataPath = path.join(dataDir, 'metadata.json');
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    console.log(`\n✓ Saved metadata: ${metadataPath}`);
    
    console.log('\n✅ DATA FETCH COMPLETE!');
    return metadata;
    
  } catch (error) {
    console.error('\n❌ ERROR FETCHING DATA:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.statusText}`);
    } else {
      console.error(`   ${error.message}`);
    }
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  fetchPoolData(config.tokenAddress)
    .then(() => {
      console.log('\n✓ Script completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n✗ Script failed:', error.message);
      process.exit(1);
    });
}

module.exports = { fetchPoolData };

