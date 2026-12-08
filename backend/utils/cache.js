const NodeCache = require('node-cache');

// Shared in-memory cache with a 60-second Time-To-Live (TTL)
const appCache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
});

/**
 * Deletes all cached doctor directory entries so subsequent requests fetch
 * fresh availability and details from MongoDB.
 */
function clearDoctorCache() {
  const keys = appCache.keys().filter((key) => key.startsWith('doctors:'));
  if (keys.length > 0) {
    appCache.del(keys);
  }
}

module.exports = {
  appCache,
  clearDoctorCache,
};
