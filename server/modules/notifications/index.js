const { query } = require('../../shared/db');
const eventBus = require('../../shared/events/eventBus');

const notificationRepo = {
  async create({ userId, type, title, message }) {
    const result = await query(
      `INSERT INTO notifications (user_id, type, title, message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, type, title, message]
    );
    return result.rows[0];
  },

  async findByUser(userId, limit = 20) {
    const result = await query(
      `SELECT * FROM notifications WHERE user_id = $1
       ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  },

  async markAsRead(notificationId, userId) {
    await query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2',
      [notificationId, userId]
    );
  },
};

// set up event listeners for creating notifications
function setupNotificationListeners(io) {
  // when a reservation is created, notify the vendor
  eventBus.on('reservation:created', async (data) => {
    try {
      const { reservation, listing } = data;
      await notificationRepo.create({
        userId: reservation.vendor_id,
        type: 'new_reservation',
        title: 'new order received!',
        message: `someone reserved ${reservation.quantity}x ${listing.title}`,
      });

      // push via websocket if vendor is connected
      if (io) {
        io.to(`user:${reservation.vendor_id}`).emit('notification', {
          type: 'new_reservation',
          message: `new order for ${listing.title}`,
        });
      }
    } catch (err) {
      console.error('notification error:', err);
    }
  });

  // when a reservation is fulfilled, notify the consumer
  eventBus.on('reservation:fulfilled', async (data) => {
    try {
      const { reservation } = data;
      await notificationRepo.create({
        userId: reservation.consumer_id,
        type: 'order_fulfilled',
        title: 'pickup confirmed!',
        message: 'your order has been marked as picked up. enjoy your meal!',
      });
    } catch (err) {
      console.error('notification error:', err);
    }
  });

  // when a new listing is created, we could notify nearby consumers
  // for now we just log it. in production this would use geo-filtering
  eventBus.on('listing:created', async (data) => {
    console.log(`new listing created: ${data.listing.title} - nearby consumers would be notified`);
  });

  console.log('notification listeners registered');
}

const notificationController = {
  async getMyNotifications(req, res) {
    try {
      const notifications = await notificationRepo.findByUser(req.user.id);
      res.json(notifications);
    } catch (err) {
      console.error('get notifications error:', err);
      res.status(500).json({ error: 'could not fetch notifications' });
    }
  },

  async markRead(req, res) {
    try {
      await notificationRepo.markAsRead(req.params.id, req.user.id);
      res.json({ message: 'marked as read' });
    } catch (err) {
      res.status(500).json({ error: 'could not update notification' });
    }
  },
};

module.exports = { notificationController, setupNotificationListeners };
