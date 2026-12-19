const express = require('express');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const { isValidAuthToken } = require('./middlewares/auth');
const { notFound } = require('./middlewares/errorHandler');

const app = express();

// Middleware setup
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    project: 'Apex ERP CRM Platform',
    timestamp: new Date().toISOString(),
  });
});

// Auth Routes (Public)
app.use('/api', authRoutes);

// Protected Core & ERP Routes
app.use('/api', isValidAuthToken, apiRoutes);

// 404 Handler
app.use(notFound);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;

