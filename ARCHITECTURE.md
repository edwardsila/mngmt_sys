# Architecture & System Flow Diagrams

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    APARTMENT MANAGEMENT SYSTEM                  │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                      Frontend (React/Vue)                        │
│  - Dashboard                                                     │
│  - Tenant Management                                             │
│  - Payment Processing                                            │
│  - Reports & Analytics                                           │
└──────────────────────────────────────────────────────────────────┘
                              ↓ HTTP/REST
┌──────────────────────────────────────────────────────────────────┐
│           Backend API (Express.js Node.js)                       │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Authentication Layer (JWT)                                │  │
│  │ - Login endpoint                                          │  │
│  │ - Token validation                                        │  │
│  │ - Role-based access control                              │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │ Route Handlers (8 Route Files)                           │    │
│  │ - Organizations          - Units                         │    │
│  │ - Apartments             - Tenants                       │    │
│  │ - Payments               - Arrears                       │    │
│  │ - Users                  - M-Pesa                        │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │ Business Logic                                           │    │
│  │ - Payment processing                                     │    │
│  │ - Arrears calculation                                    │    │
│  │ - M-Pesa matching                                        │    │
│  │ - Audit logging                                          │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
                              ↓ TCP/SQL
┌──────────────────────────────────────────────────────────────────┐
│              PostgreSQL Database (10 Tables)                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Organizations, Users, Apartments, Units                    │  │
│  │ Tenants, Payments, Arrears                                │  │
│  │ M-Pesa Transactions, Payment Methods, Audit Log            │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                              ↓ HTTPS
┌──────────────────────────────────────────────────────────────────┐
│            External Services                                     │
│  - Safaricom M-Pesa API                                          │
│  - SMS Provider (optional)                                       │
│  - Email Service (optional)                                      │
└──────────────────────────────────────────────────────────────────┘
```

---

## M-Pesa Payment Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  M-PESA PAYMENT FLOW                            │
└─────────────────────────────────────────────────────────────────┘

SCENARIO: Tenant John Doe (Phone: +254712345670) pays 15,000 KES

                        Frontend (React)
                              │
                              │ 1. User clicks "Pay via M-Pesa"
                              │
                              ↓
                        Backend API
                              │
                              │ 2. POST /api/payments/mpesa-initiate
                              │    {phoneNumber, amount, reference}
                              │
                              ↓
                   Safaricom Daraja API
                              │
                              │ 3. Initiate STK Push
                              │ "Enter PIN for 15,000 KES"
                              │
                              ↓
                       Tenant's Phone
                              │
                              │ 4. User enters M-Pesa PIN
                              │
                              ↓
                    M-Pesa Processing
                              │
                              │ 5. Payment confirmed
                              │ Receipt: LK123456A
                              │
                              ↓
                    Safaricom → Backend
                              │
                              │ 6. Webhook: POST /api/mpesa/callback
                              │    {receipt, phone, amount, date}
                              │
                              ↓
                        Backend Processing
                              │
    ┌─────────────────────────┼─────────────────────────┐
    │                         │                         │
    ↓                         ↓                         ↓
Store in              Match to Tenant           Record Payment
mpesa_transactions    phone +254712345670      in payments table
table                                            │
    │                                            │
    │◄──────────────────────┬────────────────────┘
    │                       │
    │                       ↓
    │                  Update Arrears
    │                  (amount_paid +=15,000)
    │                  (outstanding -= 15,000)
    │                  (status = 'paid')
    │
    └──────────────────────┬─────────────────────┐
                           │                     │
                           ↓                     ↓
                      Log in                Store in
                      audit_log              database
                           │                     │
                           └─────────┬───────────┘
                                     │
                                     ↓
                              Send Response
                              {status: "success"}
                                     │
                                     ↓
                              Update Dashboard
                              Show: Payment confirmed
                                    Arrears updated
                                    Receipt: LK123456A

TIME: < 2 seconds from payment to confirmation!
```

---

## Database Schema Relationships

```
┌──────────────────────────────────────────────────────────────────┐
│                    DATA RELATIONSHIPS                             │
└──────────────────────────────────────────────────────────────────┘

                    ┌────────────────────┐
                    │  organizations     │
                    │  (landlords/cos)   │
                    └────────┬───────────┘
                             │ (1:N)
                    ┌────────▼──────────────────────┐
                    │      apartments               │ ◄────┐
                    │  (Parkside Towers, etc)      │      │
                    └────────┬───────────────────────┘      │
                             │ (1:N)                        │
                    ┌────────▼──────────────────────┐       │
                    │        units                 │       │
                    │  (A101, A102, A201, etc)    │       │
                    └────────┬───────────────────────┘       │
                             │ (1:N)                        │
                    ┌────────▼──────────────────────┐       │
                    │       tenants                │       │
                    │  (John Doe, Alice, etc)     │       │
                    └────────┬───────────────────────┘       │
              ┌─────────────┬┴───────────────┬──────┐       │
              │ (1:N)       │ (1:N)          │      │       │
              ↓             ↓                ↓      ↓       │
        ┌────────────┐ ┌────────────┐ ┌──────────┐ │       │
        │  payments  │ │   arrears  │ │ ┌──────┐ │ │       │
        │ (invoices) │ │(outstanding)│ │ users │ │ │       │
        └──┬─────────┘ └────────────┘ └──────────┘ │       │
           │ (N:1)                                  │       │
           │                          ┌─────────────┘       │
           │                          │                    │
    ┌──────▼─────────────┐   ┌────────▼─────────────────┐ │
    │ payment_methods    │   │ audit_log               │ │
    │ (M-Pesa, Bank, etc)│   │ (activity tracking)      │ │
    └────────────────────┘   └─────────────────────────┘ │
                                                         │
    ┌────────────────────────────────────────────────────┘
    │ (1:N)
    ↓
┌─────────────────────────────────────┐
│   mpesa_transactions                │
│   (Raw M-Pesa data from Safaricom)  │
└─────────────────────────────────────┘
     │
     │ matched_payment_id (foreign key)
     │
     └──────────────→ payments (cross-reference)
```

---

## Tenant Lifecycle

```
┌──────────────────────────────────────────────────────────────────┐
│                    TENANT LIFECYCLE                              │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STEP 1: REGISTRATION                                            │
├─────────────────────────────────────────────────────────────────┤
│  • Create tenant record (POST /api/tenants)                     │
│  • Link to unit (unit status → "occupied")                      │
│  • Capture M-Pesa phone number                                   │
│  • Record lease dates                                            │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 2: PAYMENT TRACKING (Monthly)                              │
├─────────────────────────────────────────────────────────────────┤
│  • Auto-create arrears record for month                          │
│  • Status: "outstanding"                                         │
│  • Amount due: Unit's monthly_rent                               │
│  • Due date: 1st of month                                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 3: PAYMENT RECEIVED (Multiple Options)                     │
├─────────────────────────────────────────────────────────────────┤
│  Option A: M-Pesa (AUTOMATIC)                                    │
│  • Tenant sends money via M-Pesa                                 │
│  • Webhook auto-matches transaction                              │
│  • Payment recorded as "confirmed"                               │
│  • Arrears updated automatically                                 │
│                                                                  │
│  Option B: Manual Entry                                          │
│  • Staff records payment (POST /api/payments)                    │
│  • Specify method (bank, cash, check)                            │
│  • Arrears updated                                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 4: ARREARS UPDATE                                          │
├─────────────────────────────────────────────────────────────────┤
│  If amount_paid = amount_due:                                    │
│    Status → "paid"                                               │
│    Amount outstanding → 0                                        │
│                                                                  │
│  If amount_paid < amount_due:                                    │
│    Status → "partially_paid"                                     │
│    Amount outstanding → amount_due - amount_paid                 │
│                                                                  │
│  If amount_paid = 0 after due date:                              │
│    Status → "outstanding"                                        │
│    Penalty applied (optional)                                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 5: LEASE END / TENANT REMOVAL                              │
├─────────────────────────────────────────────────────────────────┤
│  • Update tenant status → "inactive" or "evicted"                │
│  • Update unit status → "available"                              │
│  • Generate final payment report                                 │
│  • Archive records                                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## API Request/Response Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                    TYPICAL API CALL FLOW                         │
└──────────────────────────────────────────────────────────────────┘

CLIENT REQUEST:
┌──────────────────────────────────────────────────────────────────┐
│ POST /api/payments                                               │
│ Headers: {                                                       │
│   "Authorization": "Bearer eyJhbGc...",                          │
│   "Content-Type": "application/json"                             │
│ }                                                                │
│ Body: {                                                          │
│   "tenantId": 1,                                                 │
│   "unitId": 1,                                                   │
│   "amount": 15000,                                               │
│   "paymentDate": "2024-02-01",                                   │
│   "paymentMethodId": 1,                                          │
│   "monthCovered": "2024-02",                                     │
│   "referenceNumber": "CHK-001"                                   │
│ }                                                                │
└──────────────────────────────────────────────────────────────────┘
                              ↓
SERVER PROCESSING:
┌──────────────────────────────────────────────────────────────────┐
│ 1. Validate JWT token                                            │
│    ✓ Token valid and not expired                                 │
│    ✓ User has permission                                         │
│                                                                  │
│ 2. Validate request body                                         │
│    ✓ tenantId exists                                             │
│    ✓ unitId exists                                               │
│    ✓ amount > 0                                                  │
│    ✓ paymentDate valid                                           │
│    ✓ monthCovered format YYYY-MM                                 │
│                                                                  │
│ 3. Insert into payments table                                    │
│    INSERT INTO payments (...) VALUES (...)                       │
│    RETURNING *                                                   │
│                                                                  │
│ 4. Update arrears                                                │
│    UPDATE arrears SET amount_paid = ..., status = ...            │
│    WHERE tenant_id = 1 AND month_due = '2024-02'               │
│                                                                  │
│ 5. Log activity                                                  │
│    INSERT INTO audit_log (...)                                   │
│                                                                  │
│ 6. Return response                                               │
└──────────────────────────────────────────────────────────────────┘
                              ↓
SERVER RESPONSE:
┌──────────────────────────────────────────────────────────────────┐
│ 201 Created                                                      │
│ {                                                                │
│   "id": 42,                                                      │
│   "tenant_id": 1,                                                │
│   "unit_id": 1,                                                  │
│   "amount": 15000,                                               │
│   "payment_date": "2024-02-01",                                  │
│   "payment_method_id": 1,                                        │
│   "month_covered": "2024-02",                                    │
│   "status": "confirmed",                                         │
│   "reference_number": "CHK-001",                                 │
│   "notes": null,                                                 │
│   "created_at": "2024-02-01T14:30:00Z",                         │
│   "updated_at": "2024-02-01T14:30:00Z"                          │
│ }                                                                │
└──────────────────────────────────────────────────────────────────┘
                              ↓
CLIENT RECEIVES:
┌──────────────────────────────────────────────────────────────────┐
│ Parse JSON response                                              │
│ Update UI to show:                                               │
│ ✓ Payment recorded                                               │
│ ✓ Receipt ID: 42                                                │
│ ✓ Amount: 15,000 KES                                             │
│ ✓ Month: February 2024                                           │
│ ✓ Status: Confirmed                                              │
└──────────────────────────────────────────────────────────────────┘
```

---

## Error Handling Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                    ERROR HANDLING                                │
└──────────────────────────────────────────────────────────────────┘

REQUEST → VALIDATION → ERROR CHECK → RESPONSE

Example 1: Invalid Request Data
────────────────────────────────
Request: POST /api/tenants with invalid unitId
    ↓
Validation: unitId does not exist in database
    ↓
Error: 404 Not Found
Response: { "error": "Unit not found" }

Example 2: Unauthorized Access
────────────────────────────────
Request: POST /api/apartments with invalid token
    ↓
Validation: JWT token invalid/expired
    ↓
Error: 401 Unauthorized
Response: { "error": "Invalid or expired token" }

Example 3: Database Error
────────────────────────────
Request: POST /api/payments
    ↓
Database: Connection error
    ↓
Error: 500 Internal Server Error
Response: { "error": "Database connection failed" }

Example 4: Duplicate Entry
────────────────────────────
Request: POST /api/tenants with existing phone number
    ↓
Validation: Phone number already exists
    ↓
Error: 400 Bad Request
Response: { "error": "Phone number already registered" }
```

---

## Scaling Architecture (Future)

```
┌──────────────────────────────────────────────────────────────────┐
│              ENTERPRISE SCALING SETUP                            │
└──────────────────────────────────────────────────────────────────┘

                        INTERNET
                            ↓
                    ┌───────────────┐
                    │   CloudFlare  │ (CDN + DDoS Protection)
                    └───────┬───────┘
                            ↓
                    ┌───────────────┐
                    │  Load Balancer│ (AWS ALB / Nginx)
                    └─────┬─────┬─────┘
                          │     │
         ┌────────────────┘     └────────────────┐
         │                                        │
    ┌────▼────┐                            ┌────▼────┐
    │ Server 1│ (Node.js)                  │ Server 2│ (Node.js)
    │ PM2     │                            │ PM2     │
    └────┬────┘                            └────┬────┘
         │                                      │
         └──────────┬───────────────────────────┘
                    ↓
        ┌──────────────────────────┐
        │  Connection Pool         │
        │  (20 max connections)    │
        └──────────┬───────────────┘
                   ↓
        ┌──────────────────────────┐
        │ PostgreSQL Cluster       │
        │ - Primary (write)        │
        │ - Replicas (read)        │
        │ - Automated backups      │
        │ - Point-in-time recovery │
        └──────────────────────────┘
                   ↓
        ┌──────────────────────────┐
        │  Redis Cache (optional)  │
        │  (Session storage)       │
        │  (Rate limiting)         │
        └──────────────────────────┘
                   ↓
        ┌──────────────────────────┐
        │  AWS S3 (optional)       │
        │  (Document storage)      │
        │  (Backup storage)        │
        └──────────────────────────┘
```

---

## Monitoring & Alerting

```
┌──────────────────────────────────────────────────────────────────┐
│             PRODUCTION MONITORING POINTS                         │
└──────────────────────────────────────────────────────────────────┘

Application Metrics:
├── API Response Times
├── Request Volume
├── Error Rate
├── Active Connections
└── Memory Usage

Database Metrics:
├── Query Performance
├── Connection Pool Usage
├── Slow Queries
├── Disk Space Usage
└── Backup Status

M-Pesa Integration:
├── Webhook Success Rate
├── Payment Matching Rate
├── Transaction Delays
└── Failed Transactions

Security Monitoring:
├── Failed Login Attempts
├── SQL Injection Attempts
├── DDoS Detection
└── Audit Log Changes

Alerts:
├── High error rate (> 5%)
├── Slow response time (> 2s)
├── Database connection failures
├── M-Pesa webhook failures
├── Low disk space
└── Suspicious activity
```

---

This document provides a complete visual understanding of how the system works!
