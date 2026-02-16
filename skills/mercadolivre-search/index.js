const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Search for cars on Mercado Livre
 * @param {Object} criteria - Search criteria
 * @param {string[]} criteria.brands - Car brands to search
 * @param {string[]} criteria.models - Car models to search
 * @param {number} criteria.year_min - Minimum year
 * @param {number} criteria.year_max - Maximum year
 * @param {number} criteria.price_min - Minimum price
 * @param {number} criteria.price_max - Maximum price
 * @param {number} criteria.km_max - Maximum kilometers
 * @param {string} criteria.location - Location (city-state)
 * @param {number} criteria.radius_km - Search radius in km
 * @returns {Promise<Array>} Array of car listings
 */
async function searchCars(criteria) {
  const results = [];
  
  try {
    for (const brand of criteria.brands) {
      for (const model of criteria.models) {
        const searchQuery = `${brand} ${model}`.toLowerCase();
        const url = buildMercadoLivreUrl(searchQuery, criteria);
        
        console.log(`Searching: ${searchQuery}`);
        
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        
        const $ = cheerio.load(response.data);
        
        // Parse listings
        $('.ui-search-result').each((i, element) => {
          try {
            const listing = parseListingDetails($, element, brand, model);
            
            // Filter by criteria
            if (matchesCriteria(listing, criteria)) {
              results.push(listing);
            }
          } catch (err) {
            console.error('Error parsing listing:', err.message);
          }
        });
        
        // Rate limiting - wait 2 seconds between requests
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    return results;
  } catch (error) {
    console.error('Search error:', error.message);
    return results;
  }
}

/**
 * Build Mercado Livre search URL
 */
function buildMercadoLivreUrl(query, criteria) {
  const baseUrl = 'https://carros.mercadolivre.com.br';
  const params = new URLSearchParams();
  
  params.append('Q', query);
  
  // Price range
  if (criteria.price_min) {
    params.append('PRICE', `${criteria.price_min}-${criteria.price_max || '*'}`);
  }
  
  // Year range
  if (criteria.year_min) {
    params.append('VEHICLE_YEAR', `${criteria.year_min}-${criteria.year_max || '*'}`);
  }
  
  // Location
  if (criteria.location) {
    const state = criteria.location.split('-')[1];
    if (state) {
      params.append('STATE', state);
    }
  }
  
  return `${baseUrl}/_Desde_1_NoIndex_True?${params.toString()}`;
}

/**
 * Parse listing details from HTML element
 */
function parseListingDetails($, element, expectedBrand, expectedModel) {
  const $el = $(element);
  
  // Extract title
  const title = $el.find('.ui-search-item__title').text().trim();
  
  // Extract price
  const priceText = $el.find('.price-tag-fraction').first().text().trim();
  const price = parseInt(priceText.replace(/\./g, ''));
  
  // Extract year and km from attributes
  const attributes = [];
  $el.find('.ui-search-item__group__element').each((i, attr) => {
    attributes.push($(attr).text().trim());
  });
  
  // Parse year
  let year = null;
  const yearMatch = title.match(/\b(19|20)\d{2}\b/) || 
                   attributes.find(a => /\b(19|20)\d{2}\b/.test(a))?.match(/\b(19|20)\d{2}\b/);
  if (yearMatch) {
    year = parseInt(yearMatch[0]);
  }
  
  // Parse km
  let km = null;
  const kmAttr = attributes.find(a => /km/i.test(a));
  if (kmAttr) {
    const kmMatch = kmAttr.match(/[\d.]+/);
    if (kmMatch) {
      km = parseInt(kmMatch[0].replace(/\./g, ''));
    }
  }
  
  // Extract location
  const location = $el.find('.ui-search-item__group--location').text().trim() || 
                  $el.find('.ui-search-item__location-label').text().trim();
  
  // Extract URL
  const url = $el.find('.ui-search-link').attr('href');
  
  // Extract ID from URL
  const idMatch = url?.match(/MLB-(\d+)/);
  const id = idMatch ? `ml-${idMatch[1]}` : `ml-${Date.now()}`;
  
  return {
    id,
    source: 'mercadolivre',
    brand: expectedBrand,
    model: expectedModel,
    title,
    year,
    price,
    km,
    location,
    url,
    scraped_at: new Date().toISOString()
  };
}

/**
 * Check if listing matches search criteria
 */
function matchesCriteria(listing, criteria) {
  // Price range
  if (criteria.price_min && listing.price < criteria.price_min) {
    return false;
  }
  if (criteria.price_max && listing.price > criteria.price_max) {
    return false;
  }
  
  // Year range
  if (listing.year) {
    if (criteria.year_min && listing.year < criteria.year_min) {
      return false;
    }
    if (criteria.year_max && listing.year > criteria.year_max) {
      return false;
    }
  }
  
  // KM max
  if (listing.km && criteria.km_max && listing.km > criteria.km_max) {
    return false;
  }
  
  // Exclusions
  if (criteria.exclusions) {
    const titleLower = listing.title.toLowerCase();
    for (const exclusion of criteria.exclusions) {
      if (titleLower.includes(exclusion.toLowerCase())) {
        return false;
      }
    }
  }
  
  return true;
}

/**
 * Calculate priority based on how well it matches preferences
 */
function calculatePriority(listing, criteria) {
  let score = 0;
  
  // Perfect year match
  if (listing.year && criteria.year_max) {
    const yearRange = criteria.year_max - criteria.year_min;
    const yearScore = 1 - Math.abs(listing.year - criteria.year_max) / yearRange;
    score += yearScore * 0.3;
  }
  
  // Perfect price match (middle of range)
  if (listing.price && criteria.price_min && criteria.price_max) {
    const priceRange = criteria.price_max - criteria.price_min;
    const priceMid = criteria.price_min + priceRange / 2;
    const priceScore = 1 - Math.abs(listing.price - priceMid) / (priceRange / 2);
    score += Math.max(0, priceScore) * 0.4;
  }
  
  // Low KM is better
  if (listing.km && criteria.km_max) {
    const kmScore = 1 - (listing.km / criteria.km_max);
    score += kmScore * 0.3;
  }
  
  // Priority if score > 0.8
  return score > 0.8;
}

module.exports = {
  searchCars,
  calculatePriority
};
