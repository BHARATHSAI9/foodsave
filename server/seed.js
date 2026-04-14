require('dotenv').config();

const { pool, query } = require('./shared/db');
const { migrate } = require('./shared/db/migrate');
const bcrypt = require('bcryptjs');

// creates some demo data so you can test the app without manually signing up
// run with: node seed.js (after the database is up)

async function seed() {
  console.log('running migrations first...');
  await migrate();

  console.log('clearing old demo data...');
  await query("DELETE FROM notifications WHERE user_id IN (SELECT id FROM users WHERE email IN ('ravi@demo.com', 'priya@demo.com'))");
  await query("DELETE FROM payments WHERE vendor_id IN (SELECT id FROM users WHERE email = 'ravi@demo.com')");
  await query("DELETE FROM reservations WHERE vendor_id IN (SELECT id FROM users WHERE email = 'ravi@demo.com')");
  await query("DELETE FROM listings WHERE vendor_id IN (SELECT id FROM users WHERE email = 'ravi@demo.com')");
  await query("DELETE FROM users WHERE email IN ('ravi@demo.com', 'priya@demo.com')");

  console.log('seeding demo data...');

  const passwordHash = await bcrypt.hash('password123', 10);

  // create a demo vendor
  const vendor = await query(
    `INSERT INTO users (name, email, phone, password_hash, role, business_name, is_verified)
     VALUES ($1, $2, $3, $4, $5, $6, true)
     RETURNING *`,
    ['Ravi Kumar', 'ravi@demo.com', '+919876543210', passwordHash, 'vendor', 'Ravi\'s Kitchen']
  );
  const vendorId = vendor.rows[0].id;
  console.log(`vendor created: ravi@demo.com (password: password123)`);

  // create a demo consumer
  const consumer = await query(
    `INSERT INTO users (name, email, phone, password_hash, role, is_verified)
     VALUES ($1, $2, $3, $4, $5, true)
     RETURNING *`,
    ['Priya Sharma', 'priya@demo.com', '+919876543211', passwordHash, 'consumer']
  );
  console.log(`consumer created: priya@demo.com (password: password123)`);
  console.log(`consumer qr token: ${consumer.rows[0].qr_code_token}`);

  // create some sample listings
  const now = new Date();
  const pickupStart = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
  const pickupEnd = new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours from now

  const sampleListings = [
    {
      title: 'Paneer Biryani (leftover from lunch rush)',
      description: 'freshly made today, still warm. comes with raita.',
      originalPrice: 180,
      discountedPrice: 90,
      quantity: 8,
      cuisineType: 'indian',
    },
    {
      title: 'Assorted Samosas (6 pcs)',
      description: 'mix of aloo and paneer samosas. perfect evening snack.',
      originalPrice: 120,
      discountedPrice: 60,
      quantity: 15,
      cuisineType: 'street-food',
    },
    {
      title: 'Fresh Chocolate Cake Slices',
      description: 'baked this morning. dark chocolate with ganache topping.',
      originalPrice: 250,
      discountedPrice: 150,
      quantity: 5,
      cuisineType: 'bakery',
    },
    {
      title: 'Idli Sambar Combo (4 idlis)',
      description: 'soft idlis with sambhar and coconut chutney.',
      originalPrice: 80,
      discountedPrice: 40,
      quantity: 12,
      cuisineType: 'south-indian',
    },
  ];

  for (const listing of sampleListings) {
    await query(
      `INSERT INTO listings
        (vendor_id, title, description, original_price, discounted_price, quantity, remaining_quantity,
         cuisine_type, pickup_start, pickup_end, latitude, longitude, status)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8, $9, $10, $11, 'active')`,
      [
        vendorId, listing.title, listing.description,
        listing.originalPrice, listing.discountedPrice,
        listing.quantity, listing.cuisineType,
        pickupStart.toISOString(), pickupEnd.toISOString(),
        17.385, 78.4867, // hyderabad coordinates
      ]
    );
  }
  console.log(`created ${sampleListings.length} sample listings`);

  console.log('\n--- demo accounts ---');
  console.log('vendor: ravi@demo.com / password123');
  console.log('consumer: priya@demo.com / password123');
  console.log('---------------------\n');
}

seed()
  .then(() => {
    console.log('seeding complete!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('seeding failed:', err);
    process.exit(1);
  });
