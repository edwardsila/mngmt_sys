-- Sample test data for Apartment Management System
-- Run this AFTER migrations.sql to populate test data

-- Insert test organization
INSERT INTO organizations (name, email, phone_number, address, city, country) VALUES
  ('Elite Properties Ltd', 'admin@eliteprops.com', '+254712345678', '123 Park Avenue', 'Nairobi', 'Kenya');

-- Insert test user (admin)
-- Password hash for 'admin123' using bcryptjs
INSERT INTO users (organization_id, username, email, password_hash, role, is_active) VALUES
  (1, 'admin', 'admin@eliteprops.com', '$2a$10$YourHashedPasswordHere', 'admin', true);

-- Insert test apartments
INSERT INTO apartments (organization_id, name, address, city, total_units, description) VALUES
  (1, 'Parkside Towers', '123 Park Avenue', 'Nairobi', 20, 'Modern 5-story apartment building with pool'),
  (1, 'Sunset Plaza', '456 Sunset Drive', 'Nairobi', 15, 'Contemporary apartments in upscale area'),
  (1, 'Garden Heights', '789 Garden Lane', 'Nairobi', 30, 'Budget-friendly family apartments');

-- Insert units for Parkside Towers (apartment_id = 1)
INSERT INTO units (apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description) VALUES
  (1, 'A101', 1, 2, 1, 15000, 'available', '2-bedroom apartment with balcony'),
  (1, 'A102', 1, 3, 2, 20000, 'available', '3-bedroom apartment with kitchen'),
  (1, 'A201', 2, 2, 1, 15000, 'occupied', '2-bedroom apartment'),
  (1, 'A202', 2, 1, 1, 10000, 'occupied', 'Studio apartment'),
  (1, 'A301', 3, 3, 2, 20000, 'occupied', 'Luxury 3-bedroom apartment'),
  (1, 'B101', 1, 2, 1, 15000, 'occupied', '2-bedroom apartment'),
  (1, 'B102', 1, 1, 1, 10000, 'maintenance', 'Studio - under renovation');

-- Insert units for Sunset Plaza (apartment_id = 2)
INSERT INTO units (apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description) VALUES
  (2, 'P101', 1, 2, 1, 25000, 'occupied', 'Premium 2-bedroom with city view'),
  (2, 'P102', 1, 3, 2, 35000, 'occupied', 'Premium 3-bedroom suite'),
  (2, 'P103', 1, 1, 1, 18000, 'available', 'Premium studio apartment'),
  (2, 'P201', 2, 2, 1, 25000, 'occupied', 'Premium 2-bedroom with balcony'),
  (2, 'P202', 2, 3, 2, 35000, 'available', 'Premium 3-bedroom suite');

-- Insert units for Garden Heights (apartment_id = 3)
INSERT INTO units (apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description) VALUES
  (3, 'G101', 1, 1, 1, 8000, 'occupied', 'Budget 1-bedroom apartment'),
  (3, 'G102', 1, 2, 1, 12000, 'occupied', 'Budget 2-bedroom apartment'),
  (3, 'G103', 1, 1, 1, 8000, 'available', 'Budget 1-bedroom apartment'),
  (3, 'G201', 2, 2, 1, 12000, 'occupied', 'Budget 2-bedroom apartment'),
  (3, 'G202', 2, 1, 1, 8000, 'available', 'Budget 1-bedroom apartment');

-- Insert test tenants for Parkside Towers
INSERT INTO tenants (unit_id, first_name, last_name, email, phone_number, national_id, mpesa_phone, lease_start_date, lease_end_date, monthly_rent, status, emergency_contact_name, emergency_contact_phone) VALUES
  -- Unit A201 (2BR)
  (3, 'John', 'Doe', 'john.doe@email.com', '+254712345670', 'ID123456', '+254712345670', '2023-06-15', '2025-06-15', 15000, 'active', 'Jane Doe', '+254712345671'),
  
  -- Unit A202 (1BR)
  (4, 'Alice', 'Johnson', 'alice.j@email.com', '+254712345672', 'ID123457', '+254712345672', '2023-09-01', '2025-09-01', 10000, 'active', 'Bob Johnson', '+254712345673'),
  
  -- Unit A301 (3BR)
  (5, 'Peter', 'Smith', 'peter.smith@email.com', '+254712345674', 'ID123458', '+254712345674', '2023-03-10', '2026-03-10', 20000, 'active', 'Mary Smith', '+254712345675'),
  
  -- Unit B101 (2BR)
  (6, 'Sarah', 'Williams', 'sarah.w@email.com', '+254712345676', 'ID123459', '+254712345676', '2024-01-15', '2026-01-15', 15000, 'active', 'Tom Williams', '+254712345677'),
  
  -- Unit P101 (Premium 2BR)
  (8, 'Michael', 'Brown', 'michael.b@email.com', '+254712345678', 'ID123460', '+254712345678', '2023-12-01', '2025-12-01', 25000, 'active', 'Lisa Brown', '+254712345679'),
  
  -- Unit P102 (Premium 3BR)
  (9, 'David', 'Taylor', 'david.t@email.com', '+254712345680', 'ID123461', '+254712345680', '2023-08-20', '2025-08-20', 35000, 'active', 'Emma Taylor', '+254712345681'),
  
  -- Unit P201 (Premium 2BR)
  (11, 'Rachel', 'Martinez', 'rachel.m@email.com', '+254712345682', 'ID123462', '+254712345682', '2024-02-01', '2026-02-01', 25000, 'active', 'James Martinez', '+254712345683'),
  
  -- Unit G101 (Budget 1BR)
  (15, 'Kevin', 'Anderson', 'kevin.a@email.com', '+254712345684', 'ID123463', '+254712345684', '2023-10-10', '2025-10-10', 8000, 'active', 'Susan Anderson', '+254712345685'),
  
  -- Unit G102 (Budget 2BR)
  (16, 'Sophia', 'Garcia', 'sophia.g@email.com', '+254712345686', 'ID123464', '+254712345686', '2024-01-05', '2026-01-05', 12000, 'active', 'Carlos Garcia', '+254712345687'),
  
  -- Unit G201 (Budget 2BR)
  (18, 'Oliver', 'Davis', 'oliver.d@email.com', '+254712345688', 'ID123465', '+254712345688', '2023-11-20', '2025-11-20', 12000, 'active', 'Grace Davis', '+254712345689');

-- Insert payment methods
INSERT INTO payment_methods (name, code, description, is_active) VALUES
  ('M-Pesa', 'MPESA', 'Mobile money payment via M-Pesa', true),
  ('Bank Transfer', 'BANK', 'Direct bank transfer', true),
  ('Cash', 'CASH', 'Physical cash payment', true),
  ('Check', 'CHECK', 'Payment via cheque', true);

-- Insert sample payments
INSERT INTO payments (tenant_id, unit_id, amount, payment_date, payment_method_id, month_covered, status, reference_number, notes) VALUES
  -- John Doe - Unit A201
  (1, 3, 15000, '2024-02-01', 1, '2024-02', 'confirmed', 'REF-2024-001', 'M-Pesa payment'),
  (1, 3, 15000, '2024-01-02', 1, '2024-01', 'confirmed', 'REF-2024-002', 'M-Pesa payment'),
  
  -- Alice Johnson - Unit A202
  (2, 4, 10000, '2024-02-02', 1, '2024-02', 'confirmed', 'REF-2024-003', 'M-Pesa payment'),
  (2, 4, 10000, '2024-01-05', 2, '2024-01', 'confirmed', 'BANK-123456', 'Bank transfer'),
  
  -- Peter Smith - Unit A301
  (3, 5, 20000, '2024-02-03', 1, '2024-02', 'confirmed', 'REF-2024-004', 'M-Pesa payment'),
  (3, 5, 20000, '2024-01-10', 1, '2024-01', 'confirmed', 'REF-2024-005', 'M-Pesa payment'),
  (3, 5, 20000, '2023-12-15', 3, '2023-12', 'confirmed', 'CASH-001', 'Cash payment'),
  
  -- Sarah Williams - Unit B101
  (4, 6, 15000, '2024-02-08', 1, '2024-02', 'confirmed', 'REF-2024-006', 'M-Pesa payment'),
  (4, 6, 15000, '2024-01-12', 1, '2024-01', 'confirmed', 'REF-2024-007', 'M-Pesa payment'),
  
  -- Michael Brown - Unit P101
  (5, 8, 25000, '2024-02-05', 1, '2024-02', 'confirmed', 'REF-2024-008', 'M-Pesa payment'),
  (5, 8, 25000, '2024-01-15', 1, '2024-01', 'confirmed', 'REF-2024-009', 'M-Pesa payment'),
  
  -- David Taylor - Unit P102
  (6, 9, 35000, '2024-02-06', 2, '2024-02', 'confirmed', 'BANK-123457', 'Bank transfer'),
  (6, 9, 35000, '2024-01-18', 1, '2024-01', 'confirmed', 'REF-2024-010', 'M-Pesa payment'),
  (6, 9, 35000, '2023-12-20', 1, '2023-12', 'confirmed', 'REF-2024-011', 'M-Pesa payment'),
  
  -- Rachel Martinez - Unit P201
  (7, 11, 25000, '2024-02-09', 1, '2024-02', 'confirmed', 'REF-2024-012', 'M-Pesa payment'),
  
  -- Kevin Anderson - Unit G101
  (8, 15, 8000, '2024-02-10', 1, '2024-02', 'confirmed', 'REF-2024-013', 'M-Pesa payment'),
  (8, 15, 8000, '2024-01-20', 3, '2024-01', 'confirmed', 'CASH-002', 'Cash payment'),
  
  -- Sophia Garcia - Unit G102
  (9, 16, 12000, '2024-02-11', 1, '2024-02', 'confirmed', 'REF-2024-014', 'M-Pesa payment'),
  (9, 16, 12000, '2024-01-22', 1, '2024-01', 'confirmed', 'REF-2024-015', 'M-Pesa payment'),
  
  -- Oliver Davis - Unit G201
  (10, 18, 12000, '2024-02-12', 1, '2024-02', 'confirmed', 'REF-2024-016', 'M-Pesa payment');

-- Insert sample M-Pesa transactions
INSERT INTO mpesa_transactions (mpesa_receipt_number, phone_number, amount, transaction_date, sender_name, transaction_type, status, matched_payment_id) VALUES
  ('LK123456A', '+254712345670', 15000, '2024-02-01 14:30:00', 'John Doe', 'C2B', 'completed', 1),
  ('LK123457B', '+254712345672', 10000, '2024-02-02 09:15:00', 'Alice Johnson', 'C2B', 'completed', 3),
  ('LK123458C', '+254712345674', 20000, '2024-02-03 11:45:00', 'Peter Smith', 'C2B', 'completed', 5),
  ('LK123459D', '+254712345676', 15000, '2024-02-08 16:20:00', 'Sarah Williams', 'C2B', 'completed', 8),
  ('LK123460E', '+254712345678', 25000, '2024-02-05 10:00:00', 'Michael Brown', 'C2B', 'completed', 10),
  ('LK123461F', '+254712345684', 8000, '2024-02-10 13:30:00', 'Kevin Anderson', 'C2B', 'completed', 15),
  ('LK123462G', '+254712345686', 12000, '2024-02-11 15:45:00', 'Sophia Garcia', 'C2B', 'completed', 17),
  ('LK123463H', '+254712345688', 12000, '2024-02-12 08:20:00', 'Oliver Davis', 'C2B', 'completed', 19);

-- Insert arrears records
INSERT INTO arrears (tenant_id, unit_id, month_due, amount_due, amount_paid, amount_outstanding, status, penalty_amount, due_date) VALUES
  -- John Doe - Current month (paid)
  (1, 3, '2024-02', 15000, 15000, 0, 'paid', 0, '2024-02-01'),
  
  -- Alice Johnson - Current month (paid)
  (2, 4, '2024-02', 10000, 10000, 0, 'paid', 0, '2024-02-01'),
  
  -- Peter Smith - Current month (paid)
  (3, 5, '2024-02', 20000, 20000, 0, 'paid', 0, '2024-02-01'),
  
  -- Sarah Williams - Current month (paid)
  (4, 6, '2024-02', 15000, 15000, 0, 'paid', 0, '2024-02-01'),
  
  -- Michael Brown - Current month (paid)
  (5, 8, '2024-02', 25000, 25000, 0, 'paid', 0, '2024-02-01'),
  
  -- David Taylor - Current month (outstanding)
  (6, 9, '2024-02', 35000, 0, 35000, 'outstanding', 0, '2024-02-01'),
  
  -- Rachel Martinez - Current month (outstanding - will receive reminder)
  (7, 11, '2024-02', 25000, 0, 25000, 'outstanding', 0, '2024-02-01'),
  
  -- Kevin Anderson - Current month (paid)
  (8, 15, '2024-02', 8000, 8000, 0, 'paid', 0, '2024-02-01'),
  
  -- Sophia Garcia - Current month (paid)
  (9, 16, '2024-02', 12000, 12000, 0, 'paid', 0, '2024-02-01'),
  
  -- Oliver Davis - Current month (paid)
  (10, 18, '2024-02', 12000, 12000, 0, 'paid', 0, '2024-02-01');

-- Insert some sample queries for quick checks

-- Query 1: Property occupancy overview
-- SELECT 
--   apt.name as apartment,
--   COUNT(u.id) as total_units,
--   SUM(CASE WHEN u.status = 'occupied' THEN 1 ELSE 0 END) as occupied,
--   SUM(CASE WHEN u.status = 'available' THEN 1 ELSE 0 END) as available,
--   ROUND(100.0 * SUM(CASE WHEN u.status = 'occupied' THEN 1 ELSE 0 END) / COUNT(u.id), 1) as occupancy_rate
-- FROM apartments apt
-- LEFT JOIN units u ON apt.id = u.apartment_id
-- GROUP BY apt.id, apt.name;

-- Query 2: Current month outstanding payments
-- SELECT 
--   t.first_name || ' ' || t.last_name as tenant_name,
--   u.unit_number,
--   a.name as apartment,
--   ar.amount_outstanding,
--   ar.penalty_amount,
--   t.mpesa_phone
-- FROM arrears ar
-- JOIN tenants t ON ar.tenant_id = t.id
-- JOIN units u ON ar.unit_id = u.id
-- JOIN apartments a ON u.apartment_id = a.id
-- WHERE ar.month_due = TO_CHAR(CURRENT_DATE, 'YYYY-MM')
--   AND ar.status IN ('outstanding', 'partially_paid')
-- ORDER BY ar.amount_outstanding DESC;

-- Query 3: Revenue summary by apartment
-- SELECT 
--   apt.name as apartment,
--   COUNT(DISTINCT p.tenant_id) as paying_tenants,
--   SUM(p.amount) as total_collected,
--   AVG(p.amount) as avg_payment,
--   COUNT(DISTINCT CASE WHEN p.status = 'confirmed' THEN p.id END) as confirmed_payments
-- FROM apartments apt
-- LEFT JOIN units u ON apt.id = u.apartment_id
-- LEFT JOIN payments p ON u.id = p.unit_id
-- WHERE p.payment_date >= DATE_TRUNC('month', CURRENT_DATE)
-- GROUP BY apt.id, apt.name;
