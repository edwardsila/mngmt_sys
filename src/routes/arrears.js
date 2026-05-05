// Arrears routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all arrears
router.get('/', async (req, res) => {
  try {
    const { status, organizationId } = req.query;
    
    let query = `SELECT a.*, t.first_name, t.last_name, t.phone_number, u.unit_number, apt.name as apartment_name 
                 FROM arrears a 
                 JOIN tenants t ON a.tenant_id = t.id 
                 JOIN units u ON a.unit_id = u.id 
                 JOIN apartments apt ON u.apartment_id = apt.id`;
    
    const values = [];
    
    if (status) {
      query += ` WHERE a.status = $1`;
      values.push(status);
    }
    
    query += ` ORDER BY a.due_date ASC`;
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get arrears for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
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

// Create arrears record (usually auto-generated monthly)
router.post('/', async (req, res) => {
  const { tenantId, unitId, monthDue, amountDue, dueDate } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO arrears (tenant_id, unit_id, month_due, amount_due, amount_outstanding, due_date) 
       VALUES ($1, $2, $3, $4, $4, $5) 
       RETURNING *`,
      [tenantId, unitId, monthDue, amountDue, dueDate]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get arrears summary by apartment
router.get('/apartment/:apartmentId/summary', async (req, res) => {
  try {
    const { apartmentId } = req.params;
    
    const result = await pool.query(
      `SELECT 
        a.status,
        COUNT(*) as count,
        SUM(a.amount_outstanding) as total_outstanding,
        SUM(a.penalty_amount) as total_penalties
       FROM arrears a
       JOIN units u ON a.unit_id = u.id
       WHERE u.apartment_id = $1
       GROUP BY a.status`,
      [apartmentId]
    );
    
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenants with outstanding arrears
router.get('/outstanding/list', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT t.*, apt.name as apartment_name, u.unit_number, 
              SUM(a.amount_outstanding) as total_outstanding
       FROM tenants t
       JOIN units u ON t.unit_id = u.id
       JOIN apartments apt ON u.apartment_id = apt.id
       JOIN arrears a ON t.id = a.tenant_id
       WHERE a.status IN ('outstanding', 'partially_paid')
       GROUP BY t.id, apt.name, u.unit_number
       ORDER BY total_outstanding DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Apply penalty to arrears
router.put('/:arrearsId/penalty', async (req, res) => {
  try {
    const { arrearsId } = req.params;
    const { penaltyAmount } = req.body;
    
    const result = await pool.query(
      `UPDATE arrears SET penalty_amount = penalty_amount + $1, amount_outstanding = amount_outstanding + $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 RETURNING *`,
      [penaltyAmount, arrearsId]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
