const fs = require('fs');
const path = require('path');

const CACHE_DIR = path.join(__dirname, '..', '..', 'workspace', 'memory', 'cars', 'cache');
const CACHE_FILE = path.join(CACHE_DIR, 'sent-alerts.json');

/**
 * Ensure cache directory exists
 */
function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

/**
 * Load sent alerts cache
 */
function loadCache() {
  ensureCacheDir();
  
  if (fs.existsSync(CACHE_FILE)) {
    try {
      const data = fs.readFileSync(CACHE_FILE, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      console.error('Error loading cache:', err.message);
      return {};
    }
  }
  
  return {};
}

/**
 * Save sent alerts cache
 */
function saveCache(cache) {
  ensureCacheDir();
  
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving cache:', err.message);
  }
}

/**
 * Check if alert was already sent to client
 */
function wasAlertSent(listingId, clientPhone) {
  const cache = loadCache();
  const key = `${listingId}:${clientPhone}`;
  return cache[key] || false;
}

/**
 * Mark alert as sent
 */
function markAlertSent(listingId, clientPhone) {
  const cache = loadCache();
  const key = `${listingId}:${clientPhone}`;
  cache[key] = new Date().toISOString();
  saveCache(cache);
}

/**
 * Clean old cache entries (older than 90 days)
 */
function cleanOldCache() {
  const cache = loadCache();
  const now = new Date();
  const maxAge = 90 * 24 * 60 * 60 * 1000; // 90 days in ms
  
  let cleaned = 0;
  for (const key in cache) {
    const sentDate = new Date(cache[key]);
    if (now - sentDate > maxAge) {
      delete cache[key];
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    saveCache(cache);
    console.log(`Cleaned ${cleaned} old cache entries`);
  }
}

module.exports = {
  wasAlertSent,
  markAlertSent,
  cleanOldCache
};
