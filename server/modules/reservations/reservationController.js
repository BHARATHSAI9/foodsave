const reservationRepo = require('./reservationRepo');
const listingRepo = require('../listings/listingRepo');
const userRepo = require('../users/userRepo');
const eventBus = require('../../shared/events/eventBus');

// note: this controller imports listingRepo and userRepo directly.
// in a strict modular monolith these would go through an interface or service layer.
// for this prototype, direct repo access is a pragmatic choice since everything
// is in the same process. if we extract reservations into its own service later,
// these would become api calls to the listings and users services.

const reservationController = {
  // consumer reserves food from a listing
  async reserve(req, res) {
    try {
      const { listingId, quantity = 1 } = req.body;

      if (!listingId) {
        return res.status(400).json({ error: 'listing id is required' });
      }

      // get listing details to calculate total
      const listing = await listingRepo.findById(listingId);
      if (!listing) {
        return res.status(404).json({ error: 'listing not found' });
      }

      if (listing.vendor_id === req.user.id) {
        return res.status(400).json({ error: 'you cant reserve your own listing' });
      }

      const totalAmount = listing.discounted_price * quantity;

      const result = await reservationRepo.create({
        listingId,
        consumerId: req.user.id,
        vendorId: listing.vendor_id,
        quantity,
        totalAmount,
      });

      if (result.error) {
        return res.status(400).json({ error: result.error });
      }

      // emit event for payments, notifications, dashboard
      eventBus.emit('reservation:created', {
        reservation: result.reservation,
        listing,
        consumerId: req.user.id,
      });

      res.status(201).json({
        message: 'food reserved successfully! please pick it up during the pickup window',
        reservation: result.reservation,
      });
    } catch (err) {
      console.error('reserve error:', err);
      res.status(500).json({ error: 'could not complete reservation' });
    }
  },

  // get all reservations for the logged in consumer
  async myReservations(req, res) {
    try {
      const reservations = await reservationRepo.findByConsumer(req.user.id);
      res.json(reservations);
    } catch (err) {
      console.error('get reservations error:', err);
      res.status(500).json({ error: 'could not fetch reservations' });
    }
  },

  // vendor scans consumer qr and sees their active orders
  async scanQr(req, res) {
    try {
      const { qrToken } = req.body;

      if (!qrToken) {
        return res.status(400).json({ error: 'qr token is required' });
      }

      // look up which consumer this qr belongs to
      const consumer = await userRepo.findByQrToken(qrToken);
      if (!consumer) {
        return res.status(404).json({ error: 'invalid qr code' });
      }

      // find all active reservations between this consumer and this vendor
      const reservations = await reservationRepo.findActiveByConsumerAndVendor(
        consumer.id,
        req.user.id
      );

      if (reservations.length === 0) {
        return res.json({
          message: 'no active reservations found for this customer',
          consumer: { name: consumer.name },
          reservations: [],
        });
      }

      res.json({
        consumer: { name: consumer.name },
        reservations,
      });
    } catch (err) {
      console.error('scan qr error:', err);
      res.status(500).json({ error: 'could not process qr scan' });
    }
  },

  // vendor marks an order as picked up
  async fulfillOrder(req, res) {
    try {
      const { reservationId } = req.params;

      const reservation = await reservationRepo.findById(reservationId);
      if (!reservation) {
        return res.status(404).json({ error: 'reservation not found' });
      }

      if (reservation.vendor_id !== req.user.id) {
        return res.status(403).json({ error: 'this reservation isnt for your store' });
      }

      const fulfilled = await reservationRepo.fulfill(reservationId);
      if (!fulfilled) {
        return res.status(400).json({ error: 'reservation is not in confirmed state' });
      }

      eventBus.emit('reservation:fulfilled', {
        reservation: fulfilled,
        vendorId: req.user.id,
      });

      res.json({
        message: 'order marked as picked up!',
        reservation: fulfilled,
      });
    } catch (err) {
      console.error('fulfill error:', err);
      res.status(500).json({ error: 'could not fulfill order' });
    }
  },

  // consumer cancels a reservation
  async cancel(req, res) {
    try {
      const cancelled = await reservationRepo.cancel(req.params.id, req.user.id);
      if (!cancelled) {
        return res.status(400).json({ error: 'could not cancel this reservation' });
      }

      // restore the listing quantity
      await listingRepo.restoreQuantity(cancelled.listing_id, cancelled.quantity);

      eventBus.emit('reservation:cancelled', {
        reservation: cancelled,
        consumerId: req.user.id,
      });

      res.json({ message: 'reservation cancelled', reservation: cancelled });
    } catch (err) {
      console.error('cancel error:', err);
      res.status(500).json({ error: 'could not cancel reservation' });
    }
  },
};

module.exports = reservationController;
