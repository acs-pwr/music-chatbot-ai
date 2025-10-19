const NodeCache = require('node-cache');

class CacheService {
  constructor() {
    // Cache TTL dari environment variable atau default 5 menit
    this.ttl = process.env.CACHE_TTL ? parseInt(process.env.CACHE_TTL) : 300;
    this.maxKeys = process.env.MAX_CACHE_SIZE ? parseInt(process.env.MAX_CACHE_SIZE) : 100;
    
    this.cache = new NodeCache({
      stdTTL: this.ttl,
      checkperiod: this.ttl * 0.2,
      maxKeys: this.maxKeys,
      useClones: false
    });

    // Event listeners untuk monitoring
    this.cache.on('set', (key, value) => {
      console.log(`[CACHE] Set key: ${key}`);
    });

    this.cache.on('expired', (key, value) => {
      console.log(`[CACHE] Expired key: ${key}`);
    });
  }

  // Generate cache key dari query
  generateKey(query, context = '') {
    const normalizedQuery = query.toLowerCase().trim();
    const contextHash = context ? this._simpleHash(context) : '';
    return `music_chat_${this._simpleHash(normalizedQuery)}_${contextHash}`;
  }

  // Set cache dengan optional custom TTL
  set(key, value, customTTL = null) {
    const ttl = customTTL || this.ttl;
    return this.cache.set(key, value, ttl);
  }

  // Get dari cache
  get(key) {
    return this.cache.get(key);
  }

  // Check if key exists
  has(key) {
    return this.cache.has(key);
  }

  // Delete specific key
  delete(key) {
    return this.cache.del(key);
  }

  // Clear all cache
  clear() {
    return this.cache.flushAll();
  }

  // Get cache statistics
  getStats() {
    return {
      keys: this.cache.keys().length,
      hits: this.cache.getStats().hits,
      misses: this.cache.getStats().misses,
      ksize: this.cache.getStats().ksize,
      vsize: this.cache.getStats().vsize
    };
  }

  // Simple hash function untuk generate key
  _simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }
}

module.exports = new CacheService();