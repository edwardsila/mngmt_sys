-- APARTMENT MANAGEMENT SYSTEM - DATABASE MIGRATIONS
-- PostgreSQL Setup Script

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'staff');
CREATE TYPE unit_status AS ENUM ('available', 'occupied', 'maintenance');
CREATE TYPE tenant_status AS ENUM ('active', 'inactive', 'evicted');
CREATE TYPE payment_status AS ENUM ('pending', 'confirmed', 'failed', 'refunded');
CREATE TYPE arrears_status AS ENUM ('outstanding', 'partially_paid', 'paid');
CREATE TYPE mpesa_status AS ENUM ('completed', 'failed', 'pending');

-- ========== ORGANIZATIONS TABLE ==========
CREATE TABLE organizations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_org_email ON organizations(email);

-- ========== USERS TABLE ==========
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  organization_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role user_role DEFAULT 'staff',
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_org ON users(organization_id);
CREATE INDEX idx_user_email ON users(email);

-- ========== APARTMENTS TABLE ==========
CREATE TABLE apartments (
  id SERIAL PRIMARY KEY,
  organization_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100),
  total_units INT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(organization_id, name)
);

CREATE INDEX idx_apartment_org ON apartments(organization_id);

-- ========== UNITS TABLE ==========
CREATE TABLE units (
  id SERIAL PRIMARY KEY,
  apartment_id INT NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
  unit_number VARCHAR(50) NOT NULL,
  floor_number INT,
  bedrooms INT,
  bathrooms INT,
  monthly_rent DECIMAL(10, 2) NOT NULL,
  status unit_status DEFAULT 'available',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(apartment_id, unit_number)
);

CREATE INDEX idx_unit_apartment ON units(apartment_id);
CREATE INDEX idx_unit_status ON units(status);

-- ========== TENANTS TABLE ==========
CREATE TABLE tenants (
  id SERIAL PRIMARY KEY,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone_number VARCHAR(20) NOT NULL UNIQUE,
  national_id VARCHAR(50) UNIQUE,
  mpesa_phone VARCHAR(20),
  lease_start_date DATE NOT NULL,
  lease_end_date DATE,
  monthly_rent DECIMAL(10, 2) NOT NULL,
  status tenant_status DEFAULT 'active',
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tenant_phone ON tenants(phone_number);
CREATE INDEX idx_tenant_mpesa_phone ON tenants(mpesa_phone);
CREATE INDEX idx_tenant_unit ON tenants(unit_id);
CREATE INDEX idx_tenant_status ON tenants(status);

-- ========== PAYMENT_METHODS TABLE ==========
CREATE TABLE payment_methods (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO payment_methods (name, code, description) VALUES
  ('M-Pesa', 'MPESA', 'Mobile money payment via M-Pesa'),
  ('Bank Transfer', 'BANK', 'Direct bank transfer'),
  ('Cash', 'CASH', 'Cash payment'),
  ('Check', 'CHECK', 'Payment via check'),
  ('Bank Deposit', 'DEPOSIT', 'Bank deposit'),
  ('Card Payment', 'CARD', 'Credit/Debit card payment');

-- ========== PAYMENTS TABLE ==========
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  tenant_id INT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method_id INT NOT NULL REFERENCES payment_methods(id),
  month_covered VARCHAR(7) NOT NULL,
  status payment_status DEFAULT 'pending',
  reference_number VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payment_tenant ON payments(tenant_id);
CREATE INDEX idx_payment_unit ON payments(unit_id);
CREATE INDEX idx_payment_date ON payments(payment_date);
CREATE INDEX idx_payment_status ON payments(status);
CREATE INDEX idx_payment_month ON payments(month_covered);
CREATE INDEX idx_payment_reference ON payments(reference_number);

-- ========== MPESA_TRANSACTIONS TABLE ==========
CREATE TABLE mpesa_transactions (
  id SERIAL PRIMARY KEY,
  mpesa_receipt_number VARCHAR(50) UNIQUE NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  transaction_date TIMESTAMP NOT NULL,
  sender_name VARCHAR(255),
  transaction_type VARCHAR(50),
  status mpesa_status DEFAULT 'pending',
  matched_payment_id INT REFERENCES payments(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_mpesa_phone ON mpesa_transactions(phone_number);
CREATE INDEX idx_mpesa_receipt ON mpesa_transactions(mpesa_receipt_number);
CREATE INDEX idx_mpesa_status ON mpesa_transactions(status);
CREATE INDEX idx_mpesa_date ON mpesa_transactions(transaction_date);

-- ========== ARREARS TABLE ==========
CREATE TABLE arrears (
  id SERIAL PRIMARY KEY,
  tenant_id INT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  month_due VARCHAR(7) NOT NULL,
  amount_due DECIMAL(10, 2) NOT NULL,
  amount_paid DECIMAL(10, 2) DEFAULT 0,
  amount_outstanding DECIMAL(10, 2) NOT NULL,
  status arrears_status DEFAULT 'outstanding',
  penalty_amount DECIMAL(10, 2) DEFAULT 0,
  due_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(tenant_id, month_due)
);

CREATE INDEX idx_arrears_tenant ON arrears(tenant_id);
CREATE INDEX idx_arrears_unit ON arrears(unit_id);
CREATE INDEX idx_arrears_status ON arrears(status);
CREATE INDEX idx_arrears_month ON arrears(month_due);

-- ========== AUDIT_LOG TABLE ==========
CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id INT,
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_timestamp ON audit_log(created_at);
