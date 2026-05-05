# Apartment Management System - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Include JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## ORGANIZATIONS API

### GET /organizations
Get all organizations
**Response**: `[{id, name, email, phone_number, address, city, country, created_at, updated_at}]`

### GET /organizations/:organizationId
Get organization details
**Response**: `{id, name, email, phone_number, address, city, country, created_at, updated_at}`

### POST /organizations
Create new organization
**Body**: `{name, email, phoneNumber, address, city, country}`
**Response**: `{id, name, email, phone_number, address, city, country, created_at, updated_at}`

---

## APARTMENTS API

### GET /apartments/org/:organizationId
Get all apartments for an organization
**Response**: `[{id, organization_id, name, address, city, total_units, description, created_at, updated_at}]`

### GET /apartments/:apartmentId
Get apartment details
**Response**: `{id, organization_id, name, address, city, total_units, description, created_at, updated_at}`

### GET /apartments/:apartmentId/dashboard
Get apartment dashboard with occupancy and revenue stats
**Response**: 
```json
{
  "units": {
    "total_units": 20,
    "occupied_units": 15,
    "available_units": 4,
    "maintenance_units": 1
  },
  "revenue": {
    "total_collected": 45000,
    "total_outstanding": 5000,
    "tenants_with_arrears": 3
  }
}
```

### POST /apartments
Create new apartment
**Body**: `{organizationId, name, address, city, totalUnits, description}`
**Response**: `{id, organization_id, name, address, city, total_units, description, created_at, updated_at}`

---

## UNITS API

### GET /units/apartment/:apartmentId
Get all units in an apartment with current tenant info
**Response**: `[{id, apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description, tenant_id, first_name, last_name, phone_number, tenant_status, created_at, updated_at}]`

### GET /units/:unitId
Get unit details with current tenant
**Response**: `{id, apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description, tenant_id, first_name, last_name, phone_number, email, lease_start_date, lease_end_date, apartment_name, created_at, updated_at}`

### POST /units
Create new unit
**Body**: `{apartmentId, unitNumber, floorNumber, bedrooms, bathrooms, monthlyRent, description}`
**Response**: `{id, apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description, created_at, updated_at}`

### PUT /units/:unitId/status
Update unit status (available/occupied/maintenance)
**Body**: `{status}`
**Response**: `{id, apartment_id, unit_number, floor_number, bedrooms, bathrooms, monthly_rent, status, description, created_at, updated_at}`

---

## TENANTS API

### GET /tenants/unit/:unitId
Get all tenants for a unit
**Response**: `[{id, unit_id, first_name, last_name, email, phone_number, national_id, mpesa_phone, lease_start_date, lease_end_date, monthly_rent, status, emergency_contact_name, emergency_contact_phone, created_at, updated_at}]`

### GET /tenants/:tenantId
Get tenant details with unit and apartment info
**Response**: 
```json
{
  "id": 1,
  "unit_id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone_number": "+254712345678",
  "national_id": "12345678",
  "mpesa_phone": "+254712345678",
  "lease_start_date": "2024-01-15",
  "lease_end_date": "2025-01-15",
  "monthly_rent": 15000,
  "status": "active",
  "unit_number": "A101",
  "apartment_name": "Sunrise Apartments",
  "emergency_contact_name": "Jane Doe",
  "emergency_contact_phone": "+254712345679",
  "created_at": "2024-01-15T00:00:00Z",
  "updated_at": "2024-01-15T00:00:00Z"
}
```

### POST /tenants
Create new tenant
**Body**: `{unitId, firstName, lastName, email, phoneNumber, nationalId, mpesaPhone, leaseStartDate, leaseEndDate, monthlyRent, emergencyContactName, emergencyContactPhone}`
**Response**: New tenant object
**Note**: Unit status automatically updated to "occupied"

### PUT /tenants/:tenantId
Update tenant information
**Body**: `{status, mpesaPhone, emergencyContactName, emergencyContactPhone, leaseEndDate}` (all optional)
**Response**: Updated tenant object

### GET /tenants/:tenantId/payments
Get tenant's payment history
**Response**: `[{id, tenant_id, unit_id, amount, payment_date, payment_method_id, month_covered, status, reference_number, notes, payment_method, created_at, updated_at}]`

### GET /tenants/:tenantId/arrears
Get tenant's outstanding arrears
**Response**: `[{id, tenant_id, unit_id, month_due, amount_due, amount_paid, amount_outstanding, status, penalty_amount, due_date, created_at, updated_at}]`

---

## PAYMENTS API

### POST /payments
Record a payment (generic method)
**Body**: `{tenantId, unitId, amount, paymentDate, paymentMethodId, monthCovered, referenceNumber, notes}`
**Response**: New payment object with status "confirmed"

### GET /payments/tenant/:tenantId
Get all payments for a tenant
**Response**: `[{id, tenant_id, unit_id, amount, payment_date, payment_method_id, month_covered, status, reference_number, notes, payment_method, created_at, updated_at}]`

### POST /payments/mpesa-initiate
Initiate M-Pesa STK Push payment
**Body**: `{phoneNumber, amount, accountReference}`
**Response**: 
```json
{
  "status": "success",
  "message": "STK push sent to +254712345678",
  "checkoutRequestId": "test_1234567890"
}
```

### POST /payments/mpesa-callback
M-Pesa callback endpoint (webhook from payment provider)
**Note**: Automatically processes successful M-Pesa payments and creates payment records
**Response**: `{ResultCode: 0}`

---

## ARREARS API

### GET /arrears
Get all outstanding arrears (paginated)
**Query**: `?status=outstanding|partially_paid|paid&organizationId=1`
**Response**: `[{id, tenant_id, unit_id, month_due, amount_due, amount_paid, amount_outstanding, status, penalty_amount, due_date, first_name, last_name, phone_number, unit_number, apartment_name, created_at, updated_at}]`

### GET /arrears/tenant/:tenantId
Get arrears for a specific tenant
**Response**: `[{id, tenant_id, unit_id, month_due, amount_due, amount_paid, amount_outstanding, status, penalty_amount, due_date, created_at, updated_at}]`

### POST /arrears
Create arrears record (usually auto-generated)
**Body**: `{tenantId, unitId, monthDue, amountDue, dueDate}`
**Response**: New arrears object

### GET /arrears/apartment/:apartmentId/summary
Get arrears summary for apartment
**Response**: 
```json
[
  {
    "status": "outstanding",
    "count": 5,
    "total_outstanding": 75000,
    "total_penalties": 2500
  },
  {
    "status": "partially_paid",
    "count": 2,
    "total_outstanding": 10000,
    "total_penalties": 500
  }
]
```

### GET /arrears/outstanding/list
Get all tenants with outstanding arrears
**Response**: `[{id, unit_id, first_name, last_name, phone_number, apartment_name, unit_number, total_outstanding}]`

### PUT /arrears/:arrearsId/penalty
Apply penalty to arrears
**Body**: `{penaltyAmount}`
**Response**: Updated arrears object

---

## M-PESA INTEGRATION API

### GET /mpesa/transactions
Get all M-Pesa transactions
**Query**: `?status=completed|failed|pending&limit=50`
**Response**: `[{id, mpesa_receipt_number, phone_number, amount, transaction_date, sender_name, transaction_type, status, matched_payment_id, created_at, updated_at}]`

### GET /mpesa/transactions/unmatched
Get unmatched M-Pesa transactions
**Response**: `[{id, mpesa_receipt_number, phone_number, amount, transaction_date, sender_name, transaction_type, status, matched_payment_id, created_at, updated_at}]`

### POST /mpesa/process-transaction
Manually process and match M-Pesa transaction to payment
**Body**: `{mpesaTransactionId, tenantId, monthCovered}`
**Response**: 
```json
{
  "message": "Transaction processed successfully",
  "payment": {...}
}
```

### GET /mpesa/summary
Get M-Pesa transaction summary
**Response**: 
```json
{
  "total_transactions": 150,
  "completed": 145,
  "pending": 3,
  "failed": 2,
  "total_amount_completed": 2175000,
  "matched_payments": 138
}
```

### POST /mpesa/callback
Receive M-Pesa callback (webhook endpoint)
**Note**: Called by M-Pesa payment provider
**Response**: `{ResultCode: 0}`

---

## USERS API

### POST /users/login
User login
**Body**: `{username, password}`
**Response**: 
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin",
    "organizationId": 1
  }
}
```

### POST /users
Create new user account
**Body**: `{organizationId, username, email, password, role}`
**Response**: `{id, username, email, role, organization_id}`

---

## ERROR RESPONSES

All error responses follow this format:
```json
{
  "error": "Error message description"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error

---

## SETUP INSTRUCTIONS

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Create database**:
   ```bash
   createdb apartment_management
   psql apartment_management < database/migrations.sql
   ```

4. **Start server**:
   ```bash
   npm run dev
   ```

5. **Test health endpoint**:
   ```bash
   curl http://localhost:5000/api/health
   ```
