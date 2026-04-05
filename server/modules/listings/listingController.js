const listingRepo = require('./listingRepo');
const eventBus = require('../../shared/events/eventBus');

const listingController = {
  // vendor creates a new food listing
  async create(req, res) {
    try {
      const { title, description, originalPrice, discountedPrice, quantity, photoUrl, cuisineType, pickupStart, pickupEnd, latitude, longitude } = req.body;

      // guardrails: all required fields must be present
      if (!title || !originalPrice || !discountedPrice || !quantity || !pickupStart || !pickupEnd) {
        return res.status(400).json({
          error: 'title, prices, quantity, and pickup window are all required',
        });
      }

      // discounted price should be less than original
      if (discountedPrice >= originalPrice) {
        return res.status(400).json({
          error: 'discounted price should be less than the original price',
        });
      }

      // pickup window should be in the future
      if (new Date(pickupStart) < new Date()) {
        return res.status(400).json({
          error: 'pickup window should start in the future',
        });
      }

      const listing = await listingRepo.create({
        vendorId: req.user.id,
        title,
        description,
        originalPrice,
        discountedPrice,
        quantity,
        photoUrl: photoUrl || null,
        cuisineType: cuisineType || null,
        pickupStart,
        pickupEnd,
        latitude: latitude || null,
        longitude: longitude || null,
      });

      // emit event so discovery, notifications, and dashboard can react
      eventBus.emit('listing:created', {
        listing,
        vendorId: req.user.id,
      });

      res.status(201).json({
        message: 'listing created successfully',
        listing,
      });
    } catch (err) {
      console.error('create listing error:', err);
      res.status(500).json({ error: 'could not create listing' });
    }
  },

  // get a single listing
  async getById(req, res) {
    try {
      const listing = await listingRepo.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: 'listing not found' });
      }
      res.json(listing);
    } catch (err) {
      console.error('get listing error:', err);
      res.status(500).json({ error: 'could not fetch listing' });
    }
  },

  // get all listings by the logged in vendor
  async getMyListings(req, res) {
    try {
      const listings = await listingRepo.findByVendor(req.user.id);
      res.json(listings);
    } catch (err) {
      console.error('get my listings error:', err);
      res.status(500).json({ error: 'could not fetch your listings' });
    }
  },

  // vendor removes a listing
  async remove(req, res) {
    try {
      const listing = await listingRepo.remove(req.params.id, req.user.id);
      if (!listing) {
        return res.status(404).json({ error: 'listing not found or you dont own it' });
      }

      eventBus.emit('listing:removed', {
        listingId: listing.id,
        vendorId: req.user.id,
      });

      res.json({ message: 'listing removed', listing });
    } catch (err) {
      console.error('remove listing error:', err);
      res.status(500).json({ error: 'could not remove listing' });
    }
  },
};

module.exports = listingController;
