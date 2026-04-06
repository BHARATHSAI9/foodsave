const { query } = require('../../shared/db');

// handles queries for discovering nearby food listings
// uses basic distance calculation with lat/lng
// for production we would use PostGIS but this works fine for prototype

const discoveryRepo = {
  // find active listings near a location
  // distance is approximate using the haversine-like formula in sql
  // radius is in kilometers
  async findNearby({ latitude, longitude, radius = 5, limit = 20, offset = 0, cuisineType, maxPrice }) {
    let conditions = ['l.status = \'active\'', 'l.pickup_end > NOW()'];
    let params = [latitude, longitude, radius, limit, offset];
    let paramIndex = 6;

    if (cuisineType) {
      conditions.push(`l.cuisine_type = $${paramIndex}`);
      params.push(cuisineType);
      paramIndex++;
    }

    if (maxPrice) {
      conditions.push(`l.discounted_price <= $${paramIndex}`);
      params.push(maxPrice);
      paramIndex++;
    }

    const whereClause = conditions.join(' AND ');

    const result = await query(
      `SELECT * FROM (
        SELECT l.*, u.business_name as vendor_name, u.rating as vendor_rating,
          (6371 * acos(
            cos(radians($1)) * cos(radians(l.latitude)) *
            cos(radians(l.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(l.latitude))
          )) AS distance_km
        FROM listings l
        JOIN users u ON l.vendor_id = u.id
        WHERE ${whereClause}
          AND l.latitude IS NOT NULL
          AND l.longitude IS NOT NULL
       ) AS nearby
       WHERE distance_km <= $3
       ORDER BY distance_km ASC
       LIMIT $4 OFFSET $5`,
      params
    );
    return result.rows;
  },

  // search listings by text (title or description)
  async search({ searchTerm, limit = 20, offset = 0 }) {
    const result = await query(
      `SELECT l.*, u.business_name as vendor_name, u.rating as vendor_rating
       FROM listings l
       JOIN users u ON l.vendor_id = u.id
       WHERE l.status = 'active'
         AND l.pickup_end > NOW()
         AND (l.title ILIKE $1 OR l.description ILIKE $1 OR l.cuisine_type ILIKE $1)
       ORDER BY l.created_at DESC
       LIMIT $2 OFFSET $3`,
      [`%${searchTerm}%`, limit, offset]
    );
    return result.rows;
  },

  // get all active listings (no location filter)
  // useful for users who havent shared their location
  async findAll({ limit = 20, offset = 0 }) {
    const result = await query(
      `SELECT l.*, u.business_name as vendor_name, u.rating as vendor_rating
       FROM listings l
       JOIN users u ON l.vendor_id = u.id
       WHERE l.status = 'active' AND l.pickup_end > NOW()
       ORDER BY l.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  },
};

module.exports = discoveryRepo;
