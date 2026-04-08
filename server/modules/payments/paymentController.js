const paymentRepo = require('./paymentRepo');
const eventBus = require('../../shared/events/eventBus');

// payments module listens for reservation events and handles payment automatically
// in production this would call phonepe business api
// for prototype we simulate instant payment

function setupPaymentListeners() {
  // when a reservation is created, process the payment
  eventBus.on('reservation:created', async (data) => {
    try {
      const { reservation } = data;
      const payment = await paymentRepo.create({
        reservationId: reservation.id,
        consumerId: reservation.consumer_id,
        vendorId: reservation.vendor_id,
        amount: reservation.total_amount,
      });
      console.log(`payment processed for reservation ${reservation.id}: Rs ${payment.amount}`);
    } catch (err) {
      console.error('payment processing failed:', err);
    }
  });

  // when a reservation is cancelled, refund the payment
  eventBus.on('reservation:cancelled', async (data) => {
    try {
      const { reservation } = data;
      const refund = await paymentRepo.refund(reservation.id);
      if (refund) {
        console.log(`payment refunded for reservation ${reservation.id}`);
      }
    } catch (err) {
      console.error('refund processing failed:', err);
    }
  });

  console.log('payment listeners registered');
}

const paymentController = {
  // get vendor earnings
  async getEarnings(req, res) {
    try {
      const earnings = await paymentRepo.getVendorEarnings(req.user.id);
      res.json(earnings);
    } catch (err) {
      console.error('get earnings error:', err);
      res.status(500).json({ error: 'could not fetch earnings' });
    }
  },
};

module.exports = { paymentController, setupPaymentListeners };
