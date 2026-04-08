const { query } = require('../../shared/db');

// handles all payment related database operations
// in production this would integrate with phonepe business api
// for now we simulate the payment flow

const paymentRepo = {
  // create a payment record when reservation is made
  async create({ reservationId, consumerId, vendorId, amount }) {
    const result = await query(
      `INSERT INTO payments (reservation_id, consumer_id, vendor_id, amount, payment_status)
       VALUES ($1, $2, $3, $4, 'completed')
       RETURNING *`,
      [reservationId, consumerId, vendorId, amount]
    );
    return result.rows[0];
  },

  // mark payment as refunded (when reservation is cancelled)
  async refund(reservationId) {
    const result = await query(
      `UPDATE payments SET payment_status = 'refunded', created_at = NOW()
       WHERE reservation_id = $1 AND payment_status = 'completed'
       RETURNING *`,
      [reservationId]
    );
    return result.rows[0] || null;
  },

  // get payment by reservation id
  async findByReservation(reservationId) {
    const result = await query(
      'SELECT * FROM payments WHERE reservation_id = $1',
      [reservationId]
    );
    return result.rows[0] || null;
  },

  // get vendor earnings summary (for dashboard)
  async getVendorEarnings(vendorId) {
    const result = await query(
      `SELECT
        COUNT(*) as total_transactions,
        COALESCE(SUM(CASE WHEN payment_status = 'completed' THEN amount ELSE 0 END), 0) as total_earned,
        COALESCE(SUM(CASE WHEN settled = false AND payment_status = 'completed' THEN amount ELSE 0 END), 0) as pending_settlement
       FROM payments WHERE vendor_id = $1`,
      [vendorId]
    );
    return result.rows[0];
  },
};

module.exports = paymentRepo;
