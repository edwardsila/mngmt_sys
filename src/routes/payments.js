// Payments routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const crypto = require('crypto');

// Record a payment (generic)
router.post('/', async (req, res) => {
  const { tenantId, unitId, amount, paymentDate, paymentMethodId, monthCovered, referenceNumber, notes } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO payments (tenant_id, unit_id, amount, payment_date, payment_method_id, month_covered, reference_number, notes, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [tenantId, unitId, amount, paymentDate, paymentMethodId, monthCovered, referenceNumber, notes, 'confirmed']
    );
    
    // Update arrears
    await updateArrears(tenantId, monthCovered, amount);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all payments for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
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

// M-Pesa callback endpoint
router.post('/mpesa-callback', async (req, res) => {
  try {
    console.log('M-Pesa Callback received:', req.body);
    
    const { Body } = req.body;
    
    if (Body.stkCallback.ResultCode === 0) {
      // Payment successful
      const callbackMetadata = Body.stkCallback.CallbackMetadata;
      const items = callbackMetadata.Item;
      
      let amount, receipt, phone;
      
      items.forEach(item => {
        if (item.Name === 'Amount') amount = item.Value;
        if (item.Name === 'MpesaReceiptNumber') receipt = item.Value;
        if (item.Name === 'PhoneNumber') phone = item.Value;
      });
      
      // Store M-Pesa transaction
      const mpesaTxn = await pool.query(
        `INSERT INTO mpesa_transactions (mpesa_receipt_number, phone_number, amount, transaction_date, status) 
         VALUES ($1, $2, $3, NOW(), 'completed') 
         RETURNING *`,
        [receipt, phone, amount]
      );
      
      // Find tenant with matching phone number and auto-match payment
      const tenantResult = await pool.query(
        'SELECT * FROM tenants WHERE mpesa_phone = $1',
        [phone]
      );
      
      if (tenantResult.rows.length > 0) {
        const tenant = tenantResult.rows[0];
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        
        // Create payment record
        const payment = await pool.query(
          `INSERT INTO payments (tenant_id, unit_id, amount, payment_date, payment_method_id, month_covered, reference_number, status) 
           VALUES ($1, $2, $3, CURRENT_DATE, 
             (SELECT id FROM payment_methods WHERE code = 'MPESA'), 
             $4, $5, 'confirmed') 
           RETURNING *`,
          [tenant.id, tenant.unit_id, amount, currentMonth, receipt]
        );
        
        // Update M-Pesa transaction with matched payment
        await pool.query(
          'UPDATE mpesa_transactions SET matched_payment_id = $1 WHERE id = $2',
          [payment.rows[0].id, mpesaTxn.rows[0].id]
        );
        
        // Update arrears
        await updateArrears(tenant.id, currentMonth, amount);
      }
    }
    
    res.json({ ResultCode: 0 });
  } catch (error) {
    console.error('M-Pesa callback error:', error);
    res.json({ ResultCode: 1 });
  }
});

// Initiate M-Pesa payment request
router.post('/mpesa-initiate', async (req, res) => {
  try {
    const { phoneNumber, amount, accountReference } = req.body;
    
    // This would integrate with actual M-Pesa API
    // For now, just return a mock response
    res.json({
      status: 'success',
      message: 'STK push sent to ' + phoneNumber,
      checkoutRequestId: 'test_' + Date.now()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to update arrears
async function updateArrears(tenantId, monthCovered, amount) {
  try {
    const arrearsResult = await pool.query(
      'SELECT * FROM arrears WHERE tenant_id = $1 AND month_due = $2',
      [tenantId, monthCovered]
    );
    
    if (arrearsResult.rows.length > 0) {
      const arrears = arrearsResult.rows[0];
      const newAmountPaid = arrears.amount_paid + amount;
      const newOutstanding = Math.max(0, arrears.amount_outstanding - amount);
      const newStatus = newOutstanding === 0 ? 'paid' : (newAmountPaid > 0 ? 'partially_paid' : 'outstanding');
      
      await pool.query(
        `UPDATE arrears SET amount_paid = $1, amount_outstanding = $2, status = $3, updated_at = CURRENT_TIMESTAMP 
         WHERE tenant_id = $4 AND month_due = $5`,
        [newAmountPaid, newOutstanding, newStatus, tenantId, monthCovered]
      );
    }
  } catch (error) {
    console.error('Error updating arrears:', error);
  }
}

module.exports = router;
