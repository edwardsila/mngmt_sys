// Server entry point
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes (to be implemented)
app.use('/api/organizations', require('./routes/organizations'));
app.use('/api/apartments', require('./routes/apartments'));
app.use('/api/units', require('./routes/units'));
app.use('/api/tenants', require('./routes/tenants'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/arrears', require('./routes/arrears'));
app.use('/api/users', require('./routes/users'));
app.use('/api/mpesa', require('./routes/mpesa'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Apartment Management System is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Apartment Management System running on port ${PORT}`);
});

module.exports = app;
