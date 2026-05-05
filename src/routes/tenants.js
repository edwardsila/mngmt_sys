// Tenants routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all tenants for a unit
router.get('/unit/:unitId', async (req, res) => {
  try {
    const { unitId } = req.params;
    const result = await pool.query(
      'SELECT * FROM tenants WHERE unit_id = $1 ORDER BY lease_start_date DESC',
      [unitId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant details by ID
router.get('/:tenantId', async (req, res) => {
  try {
    const { tenantId } = req.params;
    const result = await pool.query(
      'SELECT t.*, u.unit_number, u.monthly_rent, a.name as apartment_name FROM tenants t JOIN units u ON t.unit_id = u.id JOIN apartments a ON u.apartment_id = a.id WHERE t.id = $1',
      [tenantId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new tenant
router.post('/', async (req, res) => {
  const { unitId, firstName, lastName, email, phoneNumber, nationalId, mpesaPhone, leaseStartDate, leaseEndDate, monthlyRent, emergencyContactName, emergencyContactPhone } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO tenants (unit_id, first_name, last_name, email, phone_number, national_id, mpesa_phone, lease_start_date, lease_end_date, monthly_rent, emergency_contact_name, emergency_contact_phone) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
       RETURNING *`,
      [unitId, firstName, lastName, email, phoneNumber, nationalId, mpesaPhone, leaseStartDate, leaseEndDate, monthlyRent, emergencyContactName, emergencyContactPhone]
    );
    
    // Update unit status to occupied
    await pool.query('UPDATE units SET status = $1 WHERE id = $2', ['occupied', unitId]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tenant
router.put('/:tenantId', async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { status, mpesaPhone, emergencyContactName, emergencyContactPhone, leaseEndDate } = req.body;
    
    const updates = [];
    const values = [];
    let paramIndex = 1;
    
    if (status) {
      updates.push(`status = $${paramIndex++}`);
      values.push(status);
    }
    if (mpesaPhone) {
      updates.push(`mpesa_phone = $${paramIndex++}`);
      values.push(mpesaPhone);
    }
    if (emergencyContactName) {
      updates.push(`emergency_contact_name = $${paramIndex++}`);
      values.push(emergencyContactName);
    }
    if (emergencyContactPhone) {
      updates.push(`emergency_contact_phone = $${paramIndex++}`);
      values.push(emergencyContactPhone);
    }
    if (leaseEndDate) {
      updates.push(`lease_end_date = $${paramIndex++}`);
      values.push(leaseEndDate);
    }
    
    values.push(tenantId);
    const query = `UPDATE tenants SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;
    
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant payment history
router.get('/:tenantId/payments', async (req, res) => {
  try {
    const { tenantId } = req.params;
    const result = await pool.query(
      `SELECT p.*, pm.name as payment_method FROM payments p 
       JOIN payment_methods pm ON p.payment_method_id = pm.id 
       WHERE p.tenant_id = $1 
       ORDER BY p.payment_date DESC`,
      [tenantId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant arrears
router.get('/:tenantId/arrears', async (req, res) => {
  try {
    const { tenantId } = req.params;
    const result = await pool.query(
      'SELECT * FROM arrears WHERE tenant_id = $1 ORDER BY month_due DESC',
      [tenantId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
