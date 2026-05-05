# DATABASE SCHEMA DESIGN - APARTMENT MANAGEMENT SYSTEM

## Overview
PostgreSQL relational database designed to track apartments, units, tenants, payments, and M-Pesa transactions.

## Core Tables

### 1. ORGANIZATIONS (Landlords/Property Managers)
```sql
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
```

**Purpose**: Stores landlord/property manager information. Each organization can manage multiple apartments.

---

### 2. APARTMENTS
```sql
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
```

**Purpose**: Represents each apartment complex. Tracks total units and basic info.

---

### 3. UNITS
```sql
CREATE TABLE units (
  id SERIAL PRIMARY KEY,
  apartment_id INT NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
  unit_number VARCHAR(50) NOT NULL,
  floor_number INT,
  bedrooms INT,
  bathrooms INT,
  monthly_rent DECIMAL(10, 2) NOT NULL,
  status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(apartment_id, unit_number)
);
```

**Purpose**: Individual units within apartments. Tracks occupancy status and rental rates.

---

### 4. TENANTS
```sql
CREATE TABLE tenants (
  id SERIAL PRIMARY KEY,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone_number VARCHAR(20) NOT NULL UNIQUE,
  national_id VARCHAR(50) UNIQUE,
  mpesa_phone VARCHAR(20),  -- Phone number linked to M-Pesa account
  lease_start_date DATE NOT NULL,
  lease_end_date DATE,
  monthly_rent DECIMAL(10, 2) NOT NULL,
  status ENUM('active', 'inactive', 'evicted') DEFAULT 'active',
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose**: Tenant profile information. Links M-Pesa phone for payment verification.

---

### 5. PAYMENT_METHODS
```sql
CREATE TABLE payment_methods (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose**: Payment method types (M-Pesa, Bank Transfer, Cash, Check, etc.)

---

### 6. PAYMENTS
```sql
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  tenant_id INT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method_id INT NOT NULL REFERENCES payment_methods(id),
  month_covered VARCHAR(7) NOT NULL,  -- Format: YYYY-MM
  status ENUM('pending', 'confirmed', 'failed', 'refunded') DEFAULT 'pending',
  reference_number VARCHAR(255),  -- M-Pesa transaction ID or bank reference
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose**: Records all rent payments. Links to M-Pesa transactions via reference_number.

---

### 7. MPESA_TRANSACTIONS
```sql
CREATE TABLE mpesa_transactions (
  id SERIAL PRIMARY KEY,
  mpesa_receipt_number VARCHAR(50) UNIQUE NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  transaction_date TIMESTAMP NOT NULL,
  sender_name VARCHAR(255),
  transaction_type VARCHAR(50),  -- 'C2B', 'B2C', etc.
  status ENUM('completed', 'failed', 'pending') DEFAULT 'pending',
  matched_payment_id INT REFERENCES payments(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(mpesa_receipt_number)
);
```

**Purpose**: Raw M-Pesa transaction data received from the M-Pesa API. Gets matched to payments.

---

### 8. ARREARS (Outstanding Payments)
```sql
CREATE TABLE arrears (
  id SERIAL PRIMARY KEY,
  tenant_id INT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  month_due VARCHAR(7) NOT NULL,  -- Format: YYYY-MM
  amount_due DECIMAL(10, 2) NOT NULL,
  amount_paid DECIMAL(10, 2) DEFAULT 0,
  amount_outstanding DECIMAL(10, 2) NOT NULL,
  status ENUM('outstanding', 'partially_paid', 'paid') DEFAULT 'outstanding',
  penalty_amount DECIMAL(10, 2) DEFAULT 0,
  due_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(tenant_id, month_due)
);
```

**Purpose**: Tracks outstanding rent per tenant per month with penalty tracking.

---

### 9. USERS (Staff/Admin Accounts)
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  organization_id INT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'manager', 'staff') DEFAULT 'staff',
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose**: Staff/admin accounts for system access.

---

### 10. AUDIT_LOG
```sql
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
```

**Purpose**: Track all system changes for accountability and debugging.

---

## Key Relationships

```
organizations (1) -------- (many) apartments
    |
    +------ (many) users

apartments (1) -------- (many) units
    
units (1) -------- (many) tenants

tenants (1) -------- (many) payments
tenants (1) -------- (many) arrears

payments (many) -------- (1) payment_methods
payments (many) -------- (1) mpesa_transactions

mpesa_transactions (standalone) -- matched to payments when confirmed
```

---

## Indexes for Performance

```sql
-- Tenant lookups
CREATE INDEX idx_tenant_phone ON tenants(phone_number);
CREATE INDEX idx_tenant_unit ON tenants(unit_id);
CREATE INDEX idx_tenant_status ON tenants(status);

-- Payment tracking
CREATE INDEX idx_payment_tenant ON payments(tenant_id);
CREATE INDEX idx_payment_date ON payments(payment_date);
CREATE INDEX idx_payment_status ON payments(status);
CREATE INDEX idx_payment_month ON payments(month_covered);

-- Arrears tracking
CREATE INDEX idx_arrears_tenant ON arrears(tenant_id);
CREATE INDEX idx_arrears_status ON arrears(status);
CREATE INDEX idx_arrears_month ON arrears(month_due);

-- M-Pesa tracking
CREATE INDEX idx_mpesa_phone ON mpesa_transactions(phone_number);
CREATE INDEX idx_mpesa_receipt ON mpesa_transactions(mpesa_receipt_number);
CREATE INDEX idx_mpesa_status ON mpesa_transactions(status);

-- Unit/Apartment lookups
CREATE INDEX idx_unit_apartment ON units(apartment_id);
CREATE INDEX idx_apartment_org ON apartments(organization_id);

-- Audit trail
CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_timestamp ON audit_log(created_at);
```

---

## M-Pesa Integration Flow

1. **Tenant pays via M-Pesa**: Sends money to shortcode with reference
2. **M-Pesa Callback**: Payment Service Provider sends webhook to `/api/payments/mpesa-callback`
3. **System receives transaction**: Stored in `mpesa_transactions` table
4. **Auto-matching**: System matches transaction to tenant using phone number + amount
5. **Payment Recording**: Creates/updates entry in `payments` table with status 'confirmed'
6. **Arrears Update**: Updates `arrears` table to reflect payment
7. **Confirmation Sent**: SMS to tenant confirming payment received

---

## Key Features

✅ Multi-tenant apartment management
✅ Unit availability tracking
✅ Tenant lifecycle management (lease dates, status)
✅ Monthly rent tracking with arrears management
✅ M-Pesa payment integration with automatic matching
✅ Payment history and transaction audit trail
✅ Penalty tracking for late payments
✅ Staff user management with role-based access
✅ Complete audit logging

---

## Setup Instructions

See `database/migrations.sql` for complete table creation scripts.
