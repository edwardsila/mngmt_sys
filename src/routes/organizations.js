// Organizations routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all organizations
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM organizations ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get organization details
router.get('/:organizationId', async (req, res) => {
  try {
    const { organizationId } = req.params;
    const result = await pool.query(
      'SELECT * FROM organizations WHERE id = $1',
      [organizationId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create organization
router.post('/', async (req, res) => {
  const { name, email, phoneNumber, address, city, country } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO organizations (name, email, phone_number, address, city, country) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [name, email, phoneNumber, address, city, country]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
