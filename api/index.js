const express = require('express');
const cors = require('cors');
const { connectDB } = require('../backend/config/db');

const authRoutes = require('../backend/routes/authRoutes');
const visitorRoutes = require('../backend/routes/visitorRoutes');
const appointmentRoutes = require('../backend/routes/appointmentRoutes');
const passRoutes = require('../backend/routes/passRoutes');
const checkLogRoutes = require('../backend/routes/checkLogRoutes');
const adminRoutes = require('../backend/routes/adminRoutes');
const notificationRoutes = require('../backend/routes/notificationRoutes');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    system: 'PassHub Serverless API',
    timestamp: new Date().toISOString()
  });
});

app.use(async (req, res, next) => {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
    } catch (e) {
      console.warn('[Serverless DB Warn]', e.message);
    }
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/passes', passRoutes);
app.use('/api/checklogs', checkLogRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

module.exports = app;
