const { query } = require('../../shared/db');
const bcrypt = require('bcryptjs');

// handles all database operations for users
// no other module should directly query the users table

const userRepo = {
  // create a new user (vendor or consumer)
  async create({ name, email, phone, password, role, businessName }) {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO users (name, email, phone, password_hash, role, business_name)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, phone, role, business_name, qr_code_token, created_at`,
      [name, email, phone, passwordHash, role, businessName || null]
    );
    return result.rows[0];
  },

  // find user by email (used during login)
  async findByEmail(email) {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  },

  // find user by id
  async findById(id) {
    const result = await query(
      `SELECT id, name, email, phone, role, business_name, is_verified,
              qr_code_token, rating, total_ratings, flagged, created_at
       FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  // find user by their qr code token (used during pickup scanning)
  async findByQrToken(qrToken) {
    const result = await query(
      `SELECT id, name, email, phone, role FROM users WHERE qr_code_token = $1`,
      [qrToken]
    );
    return result.rows[0] || null;
  },

  // verify password during login
  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  },

  // mark user as verified (after phone otp in future)
  async markVerified(userId) {
    await query(
      'UPDATE users SET is_verified = true, updated_at = NOW() WHERE id = $1',
      [userId]
    );
  },

  // update vendor rating
  async updateRating(userId, newRating) {
    const user = await this.findById(userId);
    if (!user) return null;

    const totalRatings = user.total_ratings + 1;
    const avgRating = ((user.rating * user.total_ratings) + newRating) / totalRatings;

    await query(
      `UPDATE users SET rating = $1, total_ratings = $2, updated_at = NOW() WHERE id = $3`,
      [avgRating.toFixed(1), totalRatings, userId]
    );

    // auto flag if rating drops below 2.5
    if (avgRating < 2.5 && totalRatings >= 3) {
      await query(
        'UPDATE users SET flagged = true, updated_at = NOW() WHERE id = $1',
        [userId]
      );
    }

    return { rating: avgRating.toFixed(1), totalRatings };
  },
};

module.exports = userRepo;
