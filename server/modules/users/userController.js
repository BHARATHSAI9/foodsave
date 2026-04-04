const jwt = require('jsonwebtoken');
const userRepo = require('./userRepo');
const eventBus = require('../../shared/events/eventBus');

// generates a jwt token for the user
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

const userController = {
  // register a new user
  async signup(req, res) {
    try {
      const { name, email, phone, password, role, businessName } = req.body;

      // basic validation
      if (!name || !email || !phone || !password || !role) {
        return res.status(400).json({ error: 'all fields are required' });
      }

      if (!['vendor', 'consumer'].includes(role)) {
        return res.status(400).json({ error: 'role must be vendor or consumer' });
      }

      // vendors must provide a business name (guardrail)
      if (role === 'vendor' && !businessName) {
        return res.status(400).json({ error: 'business name is required for vendors' });
      }

      // check if email already exists
      const existing = await userRepo.findByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'this email is already registered' });
      }

      const user = await userRepo.create({ name, email, phone, password, role, businessName });
      const token = generateToken(user);

      // let other modules know about the new user
      eventBus.emit('user:created', { user });

      res.status(201).json({
        message: 'account created successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          businessName: user.business_name,
          qrCodeToken: user.qr_code_token,
        },
      });
    } catch (err) {
      console.error('signup error:', err);
      res.status(500).json({ error: 'something went wrong during signup' });
    }
  },

  // login an existing user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'email and password are required' });
      }

      const user = await userRepo.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'invalid email or password' });
      }

      const validPassword = await userRepo.verifyPassword(password, user.password_hash);
      if (!validPassword) {
        return res.status(401).json({ error: 'invalid email or password' });
      }

      const token = generateToken(user);

      res.json({
        message: 'logged in successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          businessName: user.business_name,
          qrCodeToken: user.qr_code_token,
        },
      });
    } catch (err) {
      console.error('login error:', err);
      res.status(500).json({ error: 'something went wrong during login' });
    }
  },

  // get current user profile
  async getProfile(req, res) {
    try {
      const user = await userRepo.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'user not found' });
      }

      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        businessName: user.business_name,
        isVerified: user.is_verified,
        qrCodeToken: user.qr_code_token,
        rating: user.rating,
        totalRatings: user.total_ratings,
      });
    } catch (err) {
      console.error('get profile error:', err);
      res.status(500).json({ error: 'could not fetch profile' });
    }
  },
};

module.exports = userController;
