const { query } = require('../../shared/db');

// handles all database operations for food listings
// only the listings module should use this

const listingRepo = {
  // create a new food listing
  async create({ vendorId, title, description, originalPrice, discountedPrice, quantity, photoUrl, cuisineType, pickupStart, pickupEnd, latitude, longitude }) {
    const result = await query(
      `INSERT INTO listings
        (vendor_id, title, description, original_price, discounted_price, quantity, remaining_quantity, photo_url, cuisine_type, pickup_start, pickup_end, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [vendorId, title, description, originalPrice, discountedPrice, quantity, photoUrl, cuisineType, pickupStart, pickupEnd, latitude, longitude]
    );
    return result.rows[0];
  },

  // get a listing by id
  async findById(id) {
    const result = await query(
      `SELECT l.*, u.business_name as vendor_name, u.rating as vendor_rating
       FROM listings l
       JOIN users u ON l.vendor_id = u.id
       WHERE l.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  // get all active listings by a vendor
  async findByVendor(vendorId) {
    const result = await query(
      `SELECT * FROM listings
       WHERE vendor_id = $1 AND status = 'active'
       ORDER BY created_at DESC`,
      [vendorId]
    );
    return result.rows;
  },

  // reduce remaining quantity when someone reserves
  async reduceQuantity(listingId, amount) {
    const result = await query(
      `UPDATE listings
       SET remaining_quantity = remaining_quantity - $2,
           status = CASE WHEN remaining_quantity - $2 <= 0 THEN 'sold_out' ELSE status END,
           updated_at = NOW()
       WHERE id = $1 AND remaining_quantity >= $2
       RETURNING *`,
      [listingId, amount]
    );
    return result.rows[0] || null;
  },

  // restore quantity when a reservation is cancelled
  async restoreQuantity(listingId, amount) {
    const result = await query(
      `UPDATE listings
       SET remaining_quantity = remaining_quantity + $2,
           status = 'active',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [listingId, amount]
    );
    return result.rows[0] || null;
  },

  // mark listing as removed by vendor
  async remove(listingId, vendorId) {
    const result = await query(
      `UPDATE listings SET status = 'removed', updated_at = NOW()
       WHERE id = $1 AND vendor_id = $2
       RETURNING *`,
      [listingId, vendorId]
    );
    return result.rows[0] || null;
  },

  // expire old listings (called periodically)
  async expireOldListings() {
    const result = await query(
      `UPDATE listings SET status = 'expired', updated_at = NOW()
       WHERE status = 'active' AND pickup_end < NOW()
       RETURNING id`
    );
    return result.rows;
  },
};

module.exports = listingRepo;
