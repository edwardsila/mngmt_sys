// M-Pesa routes
const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get M-Pesa transactions
router.get('/transactions', async (req, res) => {
  try {
    const { status, limit = 50 } = req.query;
    
    let query = 'SELECT * FROM mpesa_transactions';
    const values = [];
    
    if (status) {
      query += ' WHERE status = $1';
      values.push(status);
    }
    
    query += ` ORDER BY transaction_date DESC LIMIT ${limit}`;
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unmatched M-Pesa transactions (not linked to a payment)
router.get('/transactions/unmatched', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM mpesa_transactions 
       WHERE matched_payment_id IS NULL AND status = 'completed' 
       ORDER BY transaction_date DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Manual M-Pesa transaction processing
router.post('/process-transaction', async (req, res) => {
  try {
    const { mpesaTransactionId, tenantId, monthCovered } = req.body;
    
    // Get transaction details
    const txnResult = await pool.query(
      'SELECT * FROM mpesa_transactions WHERE id = $1',
      [mpesaTransactionId]
    );
    
    if (txnResult.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    const txn = txnResult.rows[0];
    
    // Get tenant details
    const tenantResult = await pool.query(
      'SELECT unit_id FROM tenants WHERE id = $1',
      [tenantId]
    );
    
    if (tenantResult.rows.length === 0) {
      return res.status(404).json({ error: 'Tenant not found' });
    }
    
    // Create payment record
    const payment = await pool.query(
      `INSERT INTO payments (tenant_id, unit_id, amount, payment_date, payment_method_id, month_covered, reference_number, status) 
       VALUES ($1, $2, $3, CURRENT_DATE, 
         (SELECT id FROM payment_methods WHERE code = 'MPESA'), 
         $4, $5, 'confirmed') 
       RETURNING *`,
      [tenantId, tenantResult.rows[0].unit_id, txn.amount, monthCovered, txn.mpesa_receipt_number]
    );
    
    // Update M-Pesa transaction with matched payment
    await pool.query(
      'UPDATE mpesa_transactions SET matched_payment_id = $1 WHERE id = $2',
      [payment.rows[0].id, mpesaTransactionId]
    );
    
    res.json({
      message: 'Transaction processed successfully',
      payment: payment.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// M-Pesa callback receiver (from STK Push)
router.post('/callback', async (req, res) => {
  try {
    console.log('M-Pesa Callback:', JSON.stringify(req.body, null, 2));
    
    const { Body } = req.body;
    
    if (!Body || !Body.stkCallback) {
      return res.json({ ResultCode: 1, ResultDesc: 'Invalid request' });
    }
    
    const { ResultCode, CallbackMetadata } = Body.stkCallback;
    
    if (ResultCode === 0) {
      // Payment successful
      const items = CallbackMetadata.Item;
      let amount, receipt, phone;
      
      items.forEach(item => {
        if (item.Name === 'Amount') amount = item.Value;
        if (item.Name === 'MpesaReceiptNumber') receipt = item.Value;
        if (item.Name === 'PhoneNumber') phone = item.Value;
      });
      
      // Store transaction
      await pool.query(
        `INSERT INTO mpesa_transactions (mpesa_receipt_number, phone_number, amount, transaction_date, status) 
         VALUES ($1, $2, $3, NOW(), 'completed') 
         ON CONFLICT (mpesa_receipt_number) DO NOTHING`,
        [receipt, phone, amount]
      );
    }
    
    res.json({ ResultCode: 0 });
  } catch (error) {
    console.error('M-Pesa callback error:', error);
    res.json({ ResultCode: 1 });
  }
});

// Get M-Pesa summary
router.get('/summary', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_transactions,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_amount_completed,
        SUM(CASE WHEN matched_payment_id IS NOT NULL THEN 1 ELSE 0 END) as matched_payments
       FROM mpesa_transactions`
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
