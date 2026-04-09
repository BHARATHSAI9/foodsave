require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { migrate } = require('./shared/db/migrate');

// import all module routes
const userRoutes = require('./modules/users/routes');
const listingRoutes = require('./modules/listings/routes');
const discoveryRoutes = require('./modules/discovery/routes');
const reservationRoutes = require('./modules/reservations/routes');
const paymentRoutes = require('./modules/payments/routes');
const notificationRoutes = require('./modules/notifications/routes');
const dashboardRoutes = require('./modules/dashboard/routes');

// import event listener setup functions
const { setupPaymentListeners } = require('./modules/payments/paymentController');
const { setupNotificationListeners } = require('./modules/notifications/index');

const app = express();
const server = http.createServer(app);

// websocket setup for real time updates
const io = new Server(server, {
  cors: { origin: '*' },
});

// middleware
app.use(cors());
app.use(express.json());

// simple request logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// mount all module routes
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/discover', discoveryRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// websocket connection handling
// users join a room based on their user id so we can push targeted notifications
io.on('connection', (socket) => {
  console.log('websocket: client connected');

  socket.on('join', (userId) => {
    socket.join(`user:${userId}`);
    console.log(`websocket: user ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('websocket: client disconnected');
  });
});

// start the server
async function start() {
  try {
    // run database migrations on startup
    await migrate();

    // register event listeners (observer pattern in action)
    setupPaymentListeners();
    setupNotificationListeners(io);

    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`\nfoodsave server running on port ${PORT}`);
      console.log(`health check: http://localhost:${PORT}/health`);
      console.log(`api base: http://localhost:${PORT}/api\n`);
    });
  } catch (err) {
    console.error('failed to start server:', err);
    process.exit(1);
  }
}

start();
