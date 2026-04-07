const { query, getClient } = require('../../shared/db');

// handles all database operations for reservations
// uses transactions for reserve flow since it touches both reservations and listings tables

const reservationRepo = {
  // create a reservation and reduce listing quantity atomically
  // this uses a transaction to avoid double-booking
  async create({ listingId, consumerId, vendorId, quantity, totalAmount }) {
    const client = await getClient();

    try {
      await client.query('BEGIN');

      // lock the listing row to prevent race conditions
      const listingResult = await client.query(
        `SELECT remaining_quantity, status FROM listings
         WHERE id = $1 FOR UPDATE`,
        [listingId]
      );

      const listing = listingResult.rows[0];
      if (!listing || listing.status !== 'active') {
        await client.query('ROLLBACK');
        return { error: 'this listing is no longer available' };
      }

      if (listing.remaining_quantity < quantity) {
        await client.query('ROLLBACK');
        return { error: `only ${listing.remaining_quantity} items left` };
      }

      // reduce the listing quantity
      const newQty = listing.remaining_quantity - quantity;
      await client.query(
        `UPDATE listings
         SET remaining_quantity = $2,
             status = CASE WHEN $2 = 0 THEN 'sold_out' ELSE status END,
             updated_at = NOW()
         WHERE id = $1`,
        [listingId, newQty]
      );

      // create the reservation
      const reservationResult = await client.query(
        `INSERT INTO reservations (listing_id, consumer_id, vendor_id, quantity, total_amount)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [listingId, consumerId, vendorId, quantity, totalAmount]
      );

      await client.query('COMMIT');
      return { reservation: reservationResult.rows[0] };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // find reservation by id
  async findById(id) {
    const result = await query(
      `SELECT r.*, l.title as listing_title, l.photo_url,
              l.pickup_start, l.pickup_end,
              u.business_name as vendor_name
       FROM reservations r
       JOIN listings l ON r.listing_id = l.id
       JOIN users u ON r.vendor_id = u.id
       WHERE r.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  // get all reservations for a consumer
  async findByConsumer(consumerId) {
    const result = await query(
      `SELECT r.*, l.title as listing_title, l.photo_url,
              l.pickup_start, l.pickup_end,
              u.business_name as vendor_name
       FROM reservations r
       JOIN listings l ON r.listing_id = l.id
       JOIN users u ON r.vendor_id = u.id
       WHERE r.consumer_id = $1
       ORDER BY r.created_at DESC`,
      [consumerId]
    );
    return result.rows;
  },

  // find active reservations between a consumer and vendor
  // used when vendor scans consumer qr code
  async findActiveByConsumerAndVendor(consumerId, vendorId) {
    const result = await query(
      `SELECT r.*, l.title as listing_title, l.photo_url,
              l.pickup_start, l.pickup_end
       FROM reservations r
       JOIN listings l ON r.listing_id = l.id
       WHERE r.consumer_id = $1
         AND r.vendor_id = $2
         AND r.status = 'confirmed'
       ORDER BY r.created_at DESC`,
      [consumerId, vendorId]
    );
    return result.rows;
  },

  // mark reservation as fulfilled (picked up)
  async fulfill(reservationId) {
    const result = await query(
      `UPDATE reservations
       SET status = 'fulfilled', fulfilled_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND status = 'confirmed'
       RETURNING *`,
      [reservationId]
    );
    return result.rows[0] || null;
  },

  // cancel a reservation
  async cancel(reservationId, consumerId) {
    const result = await query(
      `UPDATE reservations
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND consumer_id = $2 AND status = 'confirmed'
       RETURNING *`,
      [reservationId, consumerId]
    );
    return result.rows[0] || null;
  },
};

module.exports = reservationRepo;
