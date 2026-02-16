const { searchCars } = require('./index');

// Test criteria - broader search
const testCriteria = {
  brands: ['Porsche'],
  models: ['911'],
  year_min: 2010,
  year_max: 2024,
  price_min: 100000,
  price_max: 2000000,
  km_max: 200000,
  location: 'São Paulo-SP',
  radius_km: 500,
  exclusions: []
};

console.log('🏎️  Testing Facebook Marketplace scraper...\n');
console.log('Criteria:', JSON.stringify(testCriteria, null, 2));
console.log('\n---\n');

searchCars(testCriteria)
  .then(results => {
    console.log(`\n✅ Found ${results.length} cars:\n`);
    
    if (results.length === 0) {
      console.log('No cars found. This could mean:');
      console.log('- Facebook requires login for Marketplace');
      console.log('- Search parameters too restrictive');
      console.log('- Facebook blocked automated access');
    } else {
      results.forEach((car, i) => {
        console.log(`${i + 1}. ${car.title}`);
        console.log(`   Price: R$ ${car.price?.toLocaleString('pt-BR') || 'N/A'}`);
        console.log(`   Year: ${car.year || 'N/A'}`);
        console.log(`   KM: ${car.km?.toLocaleString('pt-BR') || 'N/A'}`);
        console.log(`   Location: ${car.location || 'N/A'}`);
        console.log(`   URL: ${car.url}`);
        console.log('');
      });
    }
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    console.error('\nStack trace:', err.stack);
  });
