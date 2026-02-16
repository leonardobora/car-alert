const puppeteer = require('puppeteer');
const { loadCookies } = require('./facebook-login');

/**
 * Search for cars on Facebook Marketplace
 * @param {Object} criteria - Search criteria
 * @returns {Promise<Array>} Array of car listings
 */
async function searchCars(criteria) {
  const results = [];
  let browser = null;
  
  try {
    console.log('Launching browser...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Load saved cookies for authentication
    const cookies = await loadCookies();
    if (cookies && cookies.length > 0) {
      console.log(`Loading ${cookies.length} saved cookies...`);
      await page.setCookie(...cookies);
    } else {
      console.warn('⚠️  No cookies found. Facebook may require login.');
      console.warn('   Run: node facebook-login.js to setup authentication');
    }
    
    // Set realistic viewport and user agent
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    for (const brand of criteria.brands) {
      for (const model of criteria.models) {
        const searchQuery = `${brand} ${model}`;
        console.log(`Searching Facebook Marketplace for: ${searchQuery}`);
        
        const listings = await searchMarketplace(page, searchQuery, criteria);
        results.push(...listings);
        
        // Wait between searches
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
    
    return results;
    
  } catch (error) {
    console.error('Search error:', error.message);
    return results;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Search Facebook Marketplace for a specific query
 */
async function searchMarketplace(page, query, criteria) {
  const results = [];
  
  try {
    // Build Facebook Marketplace URL
    const location = criteria.location ? criteria.location.split('-')[0] : 'Brasil';
    const radius = criteria.radius_km || 100;
    
    // Facebook Marketplace search URL structure
    // /marketplace/[location]/search?query=[query]&minPrice=[min]&maxPrice=[max]&daysSinceListed=1
    const baseUrl = 'https://www.facebook.com/marketplace';
    const searchParams = new URLSearchParams({
      query: query,
      sortBy: 'creation_time_descend',
      exact: 'false'
    });
    
    if (criteria.price_min) {
      searchParams.append('minPrice', criteria.price_min);
    }
    if (criteria.price_max) {
      searchParams.append('maxPrice', criteria.price_max);
    }
    
    const url = `${baseUrl}/category/vehicles?${searchParams.toString()}`;
    
    console.log(`Navigating to: ${url}`);
    
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: 30000
    });
    
    // Wait for listings to load
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Scroll to load more items
    await autoScroll(page);
    
    // Extract listings
    const listings = await page.evaluate((brand, model) => {
      const items = [];
      
      // Facebook Marketplace listings structure
      // This may need adjustment based on current FB structure
      const listingElements = document.querySelectorAll('a[href*="/marketplace/item/"]');
      
      listingElements.forEach(element => {
        try {
          // Extract data from the listing card
          const titleElement = element.querySelector('[class*="title"]') || element;
          const title = titleElement.textContent?.trim() || element.getAttribute('aria-label') || '';
          
          // Extract price
          const priceElement = element.querySelector('[class*="price"]');
          const priceText = priceElement?.textContent || '';
          const priceMatch = priceText.match(/R?\$?\s*([\d.,]+)/);
          const price = priceMatch ? parseInt(priceMatch[1].replace(/[.,]/g, '')) : null;
          
          // Extract location
          const locationElement = element.querySelector('[class*="location"]');
          const location = locationElement?.textContent?.trim() || '';
          
          // Extract URL
          const href = element.getAttribute('href');
          const url = href?.startsWith('http') ? href : `https://www.facebook.com${href}`;
          
          // Extract ID from URL
          const idMatch = url.match(/\/marketplace\/item\/(\d+)/);
          const id = idMatch ? `fb-${idMatch[1]}` : `fb-${Date.now()}-${items.length}`;
          
          // Only add if has price and title
          if (price && title) {
            items.push({
              id,
              source: 'facebook',
              brand,
              model,
              title,
              price,
              location,
              url,
              year: null, // Will extract from title
              km: null,   // Will extract from title
              scraped_at: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error('Error parsing listing:', err.message);
        }
      });
      
      return items;
    }, criteria.brands[0], criteria.models[0]);
    
    // Post-process listings
    for (const listing of listings) {
      // Extract year from title
      const yearMatch = listing.title.match(/\b(19|20)\d{2}\b/);
      if (yearMatch) {
        listing.year = parseInt(yearMatch[0]);
      }
      
      // Extract KM from title
      const kmMatch = listing.title.match(/([\d.]+)\s*km/i);
      if (kmMatch) {
        listing.km = parseInt(kmMatch[1].replace(/\./g, ''));
      }
      
      // Filter by criteria
      if (matchesCriteria(listing, criteria)) {
        results.push(listing);
      }
    }
    
    console.log(`Found ${results.length} matching listings`);
    return results;
    
  } catch (error) {
    console.error(`Error searching marketplace:`, error.message);
    return results;
  }
}

/**
 * Auto-scroll page to load more items
 */
async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const distance = 500;
      const maxScrolls = 5; // Limit scrolling
      let scrolls = 0;
      
      const timer = setInterval(() => {
        const scrollHeight = document.documentElement.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;
        scrolls++;
        
        if (totalHeight >= scrollHeight || scrolls >= maxScrolls) {
          clearInterval(timer);
          resolve();
        }
      }, 1000);
    });
  });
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
