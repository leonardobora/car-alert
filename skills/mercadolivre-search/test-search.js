const { searchCars } = require('./index');

// Test criteria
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

console.log('Testing Mercado Livre scraper...\n');
console.log('Criteria:', testCriteria);
console.log('\n---\n');

searchCars(testCriteria)
  .then(results => {
    console.log(`\n✅ Found ${results.length} cars:\n`);
    results.forEach((car, i) => {
      console.log(`${i + 1}. ${car.title}`);
      console.log(`   Price: R$ ${car.price?.toLocaleString('pt-BR') || 'N/A'}`);
      console.log(`   Year: ${car.year || 'N/A'}`);
      console.log(`   KM: ${car.km?.toLocaleString('pt-BR') || 'N/A'}`);
      console.log(`   Location: ${car.location || 'N/A'}`);
      console.log(`   URL: ${car.url}`);
      console.log('');
    });
  })
  .catch(err => {
    console.error('❌ Error:', err);
  });
