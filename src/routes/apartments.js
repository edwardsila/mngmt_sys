// Apartments routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all apartments for an organization
router.get('/org/:organizationId', async (req, res) => {
  try {
    const { organizationId } = req.params;
    const result = await pool.query(
      'SELECT * FROM apartments WHERE organization_id = $1 ORDER BY name',
      [organizationId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get apartment details
router.get('/:apartmentId', async (req, res) => {
  try {
    const { apartmentId } = req.params;
    const result = await pool.query(
      'SELECT * FROM apartments WHERE id = $1',
      [apartmentId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Apartment not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create apartment
router.post('/', async (req, res) => {
  const { organizationId, name, address, city, totalUnits, description } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO apartments (organization_id, name, address, city, total_units, description) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [organizationId, name, address, city, totalUnits, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get apartment dashboard
router.get('/:apartmentId/dashboard', async (req, res) => {
  try {
    const { apartmentId } = req.params;
    
    // Total units and occupancy
    const unitsData = await pool.query(
      `SELECT 
        COUNT(*) as total_units,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied_units,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available_units,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance_units
       FROM units WHERE apartment_id = $1`,
      [apartmentId]
    );
    
    // Revenue and arrears
    const revenueData = await pool.query(
      `SELECT 
        SUM(CASE WHEN p.status = 'confirmed' THEN p.amount ELSE 0 END) as total_collected,
        SUM(a.amount_outstanding) as total_outstanding,
        COUNT(DISTINCT CASE WHEN a.status IN ('outstanding', 'partially_paid') THEN a.tenant_id END) as tenants_with_arrears
       FROM units u
       LEFT JOIN tenants t ON u.id = t.unit_id
       LEFT JOIN payments p ON t.id = p.tenant_id
       LEFT JOIN arrears a ON t.id = a.tenant_id
       WHERE u.apartment_id = $1`,
      [apartmentId]
    );
    
    res.json({
      units: unitsData.rows[0],
      revenue: revenueData.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
