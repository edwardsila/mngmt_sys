// Units routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all units for an apartment
router.get('/apartment/:apartmentId', async (req, res) => {
  try {
    const { apartmentId } = req.params;
    const result = await pool.query(
      `SELECT u.*, t.id as tenant_id, t.first_name, t.last_name, t.phone_number, t.status as tenant_status 
       FROM units u 
       LEFT JOIN tenants t ON u.id = t.unit_id AND t.status = 'active'
       WHERE u.apartment_id = $1 
       ORDER BY u.unit_number`,
      [apartmentId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unit details
router.get('/:unitId', async (req, res) => {
  try {
    const { unitId } = req.params;
    const result = await pool.query(
      `SELECT u.*, t.id as tenant_id, t.first_name, t.last_name, t.phone_number, t.email, t.lease_start_date, t.lease_end_date,
              apt.name as apartment_name
       FROM units u 
       LEFT JOIN tenants t ON u.id = t.unit_id AND t.status = 'active'
       LEFT JOIN apartments apt ON u.apartment_id = apt.id
       WHERE u.id = $1`,
      [unitId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create unit
router.post('/', async (req, res) => {
  const { apartmentId, unitNumber, floorNumber, bedrooms, bathrooms, monthlyRent, description } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO units (apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, description) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [apartmentId, unitNumber, floorNumber, bedrooms, bathrooms, monthlyRent, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update unit status
router.put('/:unitId/status', async (req, res) => {
  try {
    const { unitId } = req.params;
    const { status } = req.body;
    
    const result = await pool.query(
      'UPDATE units SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, unitId]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
