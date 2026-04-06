const discoveryRepo = require('./discoveryRepo');

const discoveryController = {
  // find nearby listings based on user location
  async nearby(req, res) {
    try {
      const { latitude, longitude, radius, cuisineType, maxPrice } = req.query;

      if (!latitude || !longitude) {
        return res.status(400).json({ error: 'latitude and longitude are required' });
      }

      const listings = await discoveryRepo.findNearby({
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        radius: radius ? parseFloat(radius) : 5,
        cuisineType: cuisineType || null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
      });

      res.json({
        count: listings.length,
        listings,
      });
    } catch (err) {
      console.error('nearby search error:', err);
      res.status(500).json({ error: 'could not fetch nearby listings' });
    }
  },

  // search listings by keyword
  async search(req, res) {
    try {
      const { q } = req.query;

      if (!q || q.trim().length === 0) {
        return res.status(400).json({ error: 'search query is required' });
      }

      const listings = await discoveryRepo.search({ searchTerm: q.trim() });

      res.json({
        count: listings.length,
        listings,
      });
    } catch (err) {
      console.error('search error:', err);
      res.status(500).json({ error: 'search failed' });
    }
  },

  // get all active listings (fallback when location isnt available)
  async all(req, res) {
    try {
      const { page = 1 } = req.query;
      const limit = 20;
      const offset = (page - 1) * limit;

      const listings = await discoveryRepo.findAll({ limit, offset });

      res.json({
        count: listings.length,
        page: parseInt(page),
        listings,
      });
    } catch (err) {
      console.error('fetch all listings error:', err);
      res.status(500).json({ error: 'could not fetch listings' });
    }
  },
};

module.exports = discoveryController;
