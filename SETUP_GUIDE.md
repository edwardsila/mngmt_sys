# Apartment Management System - Setup Guide

## System Overview

This is a comprehensive backend apartment management system designed to help landlords and property managers:
- Track multiple apartment complexes with multiple units
- Manage tenant information and lease lifecycles
- Record and track rent payments with M-Pesa integration
- Monitor payment arrears and outstanding balances
- Generate reports on occupancy and revenue

---

## Technology Stack

### Backend
- **Framework**: Express.js (Node.js)
- **Language**: JavaScript
- **Database**: PostgreSQL (recommended for production)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcryptjs

### Key Dependencies
```json
{
  "express": "REST API framework",
  "pg": "PostgreSQL client",
  "bcryptjs": "Password hashing",
  "jsonwebtoken": "JWT authentication",
  "dotenv": "Environment configuration",
  "cors": "Cross-origin requests",
  "axios": "HTTP client for M-Pesa integration"
}
```

---

## Database Selection: PostgreSQL

### Why PostgreSQL?

✅ **Relational Structure**: Perfect for apartment/unit/tenant relationships
✅ **JSONB Support**: Store flexible audit logs and metadata
✅ **ENUM Types**: Built-in status fields (active/inactive, etc.)
✅ **Transactions**: Ensure payment consistency
✅ **Indexes**: Fast queries for large datasets
✅ **Scalability**: Handles thousands of apartments/units/payments
✅ **Open Source**: No licensing costs
✅ **Reliability**: Proven track record for business systems
✅ **Advanced Features**: Array types, range types, full-text search

### Alternative Databases

| Database | Use Case | Pros | Cons |
|----------|----------|------|------|
| **PostgreSQL** | ⭐ Recommended | Robust, scalable, JSONB | Slight learning curve |
| **MySQL/MariaDB** | Lightweight option | Simple setup | Limited JSONB support |
| **MongoDB** | Document-based | Flexible schema | Poor for relational data |
| **Firebase** | Quick MVP | Real-time sync | Expensive at scale |

---

## Installation Steps

### Prerequisites
- Node.js 14+ and npm
- PostgreSQL 12+
- Git

### 1. Clone and Setup

```bash
cd /home/islam/Desktop/mngmt_sys

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### 2. Configure Environment (.env file)

```bash
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/apartment_management
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=apartment_management
DATABASE_USER=postgres
DATABASE_PASSWORD=your_secure_password

# Server
NODE_ENV=development
PORT=5000

# Authentication
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars
JWT_EXPIRE=7d

# M-Pesa Configuration (Get from Safaricom)
MPESA_CONSUMER_KEY=your_consumer_key_from_mpesa
MPESA_CONSUMER_SECRET=your_consumer_secret_from_mpesa
MPESA_SHORTCODE=your_mpesa_shortcode
MPESA_PASSKEY=your_mpesa_passkey
MPESA_ENVIRONMENT=sandbox  # Use 'sandbox' for testing, 'production' for live
```

### 3. Create PostgreSQL Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE apartment_management;

# Exit
\q

# Run migrations
psql -U postgres -d apartment_management -f database/migrations.sql
```

Or using createdb:
```bash
createdb -U postgres apartment_management
psql -U postgres -d apartment_management -f database/migrations.sql
```

### 4. Start the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server should start on `http://localhost:5000`

### 5. Verify Installation

```bash
curl http://localhost:5000/api/health

# Response:
# {"status":"OK","message":"Apartment Management System is running"}
```

---

## Project Structure

```
mngmt_sys/
├── src/
│   ├── config/
│   │   └── database.js          # PostgreSQL connection
│   ├── routes/
│   │   ├── organizations.js     # Landlord/company endpoints
│   │   ├── apartments.js        # Apartment complex endpoints
│   │   ├── units.js             # Individual unit endpoints
│   │   ├── tenants.js           # Tenant management endpoints
│   │   ├── payments.js          # Payment recording endpoints
│   │   ├── arrears.js           # Arrears tracking endpoints
│   │   ├── users.js             # User authentication
│   │   └── mpesa.js             # M-Pesa integration
│   └── server.js                # Main Express app
├── database/
│   └── migrations.sql           # SQL schema setup
├── package.json                 # Dependencies
├── .env.example                 # Environment template
├── DATABASE_DESIGN.md           # Complete DB schema documentation
├── API_DOCUMENTATION.md         # API endpoints reference
└── SETUP_GUIDE.md              # This file
```

---

## Database Schema Overview

### Main Tables

1. **organizations** - Landlord/property manager companies
2. **users** - Staff and admin accounts
3. **apartments** - Apartment complexes
4. **units** - Individual apartment units
5. **tenants** - Tenant information and lease details
6. **payments** - All rent payments received
7. **arrears** - Outstanding rent tracking
8. **mpesa_transactions** - Raw M-Pesa payment data
9. **payment_methods** - Payment type definitions
10. **audit_log** - System activity tracking

See `DATABASE_DESIGN.md` for complete schema documentation.

---

## M-Pesa Integration Setup

### How It Works

1. **Tenant receives STK Push**: System initiates payment request
2. **Tenant enters M-Pesa PIN**: Payment processed
3. **M-Pesa sends callback**: Payment confirmed/failed
4. **System processes webhook**: Records payment and updates arrears
5. **Tenant receives SMS**: Confirmation message

### Getting M-Pesa Credentials

1. Visit [Safaricom Daraja Portal](https://developer.safaricom.co.ke/)
2. Sign up for API access
3. Create a new "App" for your apartment system
4. Get:
   - Consumer Key
   - Consumer Secret
   - Short Code
   - Pass Key
5. Add to `.env` file

### Testing M-Pesa (Sandbox)

```bash
# Use sandbox credentials in .env
MPESA_ENVIRONMENT=sandbox

# Test with sandbox phone numbers
MPESA_TEST_PHONE=254708374149
```

### Example M-Pesa Payment Flow

```
POST /api/payments/mpesa-initiate
{
  "phoneNumber": "+254712345678",
  "amount": 15000,
  "accountReference": "TENANT-001"
}

Response: STK push sent to phone
User enters PIN and payment is processed
M-Pesa calls POST /api/mpesa/callback
System records payment and updates tenant's account
```

---

## Key Features

### 1. Tenant Management
- Add tenants with lease information
- Track lease start/end dates
- Maintain emergency contact information
- Link M-Pesa phone number for auto-payment matching

### 2. Payment Tracking
- Record payments via multiple methods (M-Pesa, bank, cash)
- Automatic M-Pesa transaction matching
- Monthly payment tracking by unit
- Payment confirmation history

### 3. Arrears Management
- Automatic monthly arrears generation
- Track outstanding amounts
- Apply late payment penalties
- Identify tenants with outstanding balances
- Generate arrears reports

### 4. M-Pesa Integration
- Automatic payment confirmation
- Transaction matching by phone number
- Webhook processing for real-time updates
- Support for STK Push payments
- Transaction reconciliation

### 5. Dashboard & Reports
- Apartment occupancy overview
- Revenue collection summary
- Outstanding arrears by apartment
- Payment method breakdown
- Tenant payment history

### 6. Security
- JWT-based authentication
- Role-based access control (admin, manager, staff)
- Password hashing with bcryptjs
- Complete audit logging
- IP tracking for security monitoring

---

## Common API Usage Examples

### Create Organization
```bash
curl -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Properties Limited",
    "email": "info@johnprops.com",
    "phoneNumber": "+254712345678",
    "address": "Nairobi, Kenya",
    "city": "Nairobi",
    "country": "Kenya"
  }'
```

### Create Apartment
```bash
curl -X POST http://localhost:5000/api/apartments \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId": 1,
    "name": "Sunrise Apartments",
    "address": "123 Main Street",
    "city": "Nairobi",
    "totalUnits": 20,
    "description": "Modern apartment complex"
  }'
```

### Add Tenant
```bash
curl -X POST http://localhost:5000/api/tenants \
  -H "Content-Type: application/json" \
  -d '{
    "unitId": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phoneNumber": "+254712345678",
    "mpesaPhone": "+254712345678",
    "leaseStartDate": "2024-01-15",
    "leaseEndDate": "2025-01-15",
    "monthlyRent": 15000,
    "emergencyContactName": "Jane Doe",
    "emergencyContactPhone": "+254712345679"
  }'
```

### Record Payment
```bash
curl -X POST http://localhost:5000/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": 1,
    "unitId": 1,
    "amount": 15000,
    "paymentDate": "2024-02-01",
    "paymentMethodId": 1,
    "monthCovered": "2024-02",
    "referenceNumber": "CHK-12345",
    "notes": "Check payment received"
  }'
```

---

## Troubleshooting

### Database Connection Issues

```bash
# Test PostgreSQL connection
psql -U postgres -d apartment_management

# Check if tables exist
\dt

# Check connection string
echo $DATABASE_URL
```

### M-Pesa Callback Not Working

- Verify callback URL is public (not localhost)
- Check MPESA_ENVIRONMENT is set correctly
- Ensure webhook endpoint is accessible
- Check firewall/network settings
- Review logs for callback errors

### JWT Token Expired

- Token expires after JWT_EXPIRE period (default 7 days)
- User must login again to get new token
- Add token refresh endpoint if needed

---

## Production Deployment

### Before Going Live

1. **Security**:
   - Change all default credentials
   - Use strong JWT_SECRET (32+ characters)
   - Enable HTTPS/SSL
   - Set NODE_ENV=production

2. **Database**:
   - Use managed PostgreSQL service (AWS RDS, DigitalOcean, etc.)
   - Enable automated backups
   - Set up monitoring

3. **M-Pesa**:
   - Switch from sandbox to production environment
   - Get production credentials from Safaricom
   - Update callback URL to production domain

4. **Deployment**:
   - Use process manager (PM2)
   - Set up reverse proxy (Nginx)
   - Enable logging and monitoring

### Sample PM2 Configuration

```bash
# Install PM2
npm install -g pm2

# Create pm2 config
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'apartment-system',
    script: './src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
EOF

# Start with PM2
pm2 start ecosystem.config.js

# Enable auto-restart on reboot
pm2 startup
pm2 save
```

---

## Support & Documentation

- **Database Design**: See `DATABASE_DESIGN.md`
- **API Reference**: See `API_DOCUMENTATION.md`
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **M-Pesa Integration**: https://developer.safaricom.co.ke/
- **Express.js**: https://expressjs.com/

---

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Setup PostgreSQL database
3. ✅ Configure `.env` file
4. ✅ Run migrations: `psql ... < database/migrations.sql`
5. ✅ Start server: `npm run dev`
6. ✅ Create organization via API
7. ✅ Add apartments and units
8. ✅ Register tenants
9. ✅ Setup M-Pesa integration
10. ✅ Build frontend interface (React/Vue recommended)

---

Good luck with your apartment management system! 🎉
