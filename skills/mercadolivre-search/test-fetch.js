const axios = require('axios');
const fs = require('fs');

const url = 'https://carros.mercadolivre.com.br/porsche-911/_Desde_1_NoIndex_True';

console.log(`Fetching: ${url}\n`);

axios.get(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
})
  .then(response => {
    console.log(`✅ Response status: ${response.status}`);
    console.log(`Content-Type: ${response.headers['content-type']}`);
    console.log(`Content length: ${response.data.length} chars\n`);
    
    // Save to file for inspection
    fs.writeFileSync('debug-ml-response.html', response.data, 'utf8');
    console.log('✅ Saved response to debug-ml-response.html');
    
    // Check for listings
    const listingMatches = response.data.match(/ui-search-result/g);
    console.log(`\nFound ${listingMatches?.length || 0} instances of "ui-search-result"`);
    
    // Check if it's a CAPTCHA or block page
    if (response.data.includes('captcha') || response.data.includes('blocked')) {
      console.log('⚠️  WARNING: Page may contain CAPTCHA or block message');
    }
    
    // Look for price indicators
    const priceMatches = response.data.match(/price-tag/g);
    console.log(`Found ${priceMatches?.length || 0} instances of "price-tag"`);
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    if (err.response) {
      console.error(`Status: ${err.response.status}`);
      console.error(`Headers:`, err.response.headers);
    }
  });
