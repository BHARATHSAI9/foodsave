const { query } = require('../../shared/db');

// vendor dashboard aggregates data from multiple tables
// but accesses them through well defined queries, not through other modules repos

const dashboardController = {
  async getStats(req, res) {
    try {
      const vendorId = req.user.id;

      // get listing stats
      const listingStats = await query(
        `SELECT
          COUNT(*) FILTER (WHERE status = 'active') as active_listings,
          COUNT(*) FILTER (WHERE status = 'sold_out') as sold_out_listings,
          COUNT(*) as total_listings
         FROM listings WHERE vendor_id = $1`,
        [vendorId]
      );

      // get reservation stats
      const reservationStats = await query(
        `SELECT
          COUNT(*) FILTER (WHERE status = 'confirmed') as pending_pickups,
          COUNT(*) FILTER (WHERE status = 'fulfilled') as completed_orders,
          COUNT(*) as total_orders
         FROM reservations WHERE vendor_id = $1`,
        [vendorId]
      );

      // get earnings
      const earnings = await query(
        `SELECT
          COALESCE(SUM(CASE WHEN payment_status = 'completed' THEN amount ELSE 0 END), 0) as total_earned,
          COALESCE(SUM(CASE WHEN settled = false AND payment_status = 'completed' THEN amount ELSE 0 END), 0) as pending_settlement
         FROM payments WHERE vendor_id = $1`,
        [vendorId]
      );

      // calculate food saved (based on fulfilled orders)
      const foodSaved = await query(
        `SELECT COALESCE(SUM(r.quantity), 0) as items_saved
         FROM reservations r
         WHERE r.vendor_id = $1 AND r.status = 'fulfilled'`,
        [vendorId]
      );

      res.json({
        listings: listingStats.rows[0],
        orders: reservationStats.rows[0],
        earnings: earnings.rows[0],
        impact: {
          itemsSaved: parseInt(foodSaved.rows[0].items_saved),
        },
      });
    } catch (err) {
      console.error('dashboard error:', err);
      res.status(500).json({ error: 'could not load dashboard' });
    }
  },
};

module.exports = dashboardController;
