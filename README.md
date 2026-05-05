# 🏢 Apartment Management System

A comprehensive backend system for managing apartment complexes, tracking tenants, recording rent payments, and integrating with M-Pesa for automatic payment processing.

## ✨ Features

### 📋 Apartment & Unit Management
- Manage multiple apartment complexes
- Track individual units with detailed information
- Monitor unit availability (available, occupied, maintenance)
- Automatic occupancy rate calculations

### 👥 Tenant Management
- Complete tenant profile management
- Lease tracking with start/end dates
- Link M-Pesa phone number for automatic payment matching
- Emergency contact information
- Tenant status tracking (active, inactive, evicted)

### 💰 Payment Processing
- Record payments via multiple methods (M-Pesa, bank, cash, check)
- Monthly rent tracking
- Automatic M-Pesa integration with instant confirmation
- Payment history per tenant
- Transaction reference tracking

### 📊 Arrears Tracking
- Automatic monthly arrears generation
- Outstanding balance tracking per tenant
- Late payment penalty system
- Arrears summary by apartment
- Quick identification of delinquent tenants

### 📱 M-Pesa Integration
- STK Push payment initiation
- Automatic transaction matching via phone number
- Real-time webhook processing
- Transaction reconciliation
- Unmatched payment tracking
- Complete transaction history and reporting

### 🔐 Security Features
- JWT-based authentication
- Role-based access control (admin, manager, staff)
- Password hashing with bcryptjs
- Complete audit logging of all system changes
- IP address tracking

### 📈 Analytics & Reporting
- Apartment occupancy dashboard
- Revenue collection summary
- Outstanding arrears reports
- Payment method breakdown
- Tenant payment history analysis

---

## 🗄️ Database: PostgreSQL

We use **PostgreSQL** as the primary database because:

✅ **Relational Data Model**: Perfect for apartment/unit/tenant relationships  
✅ **JSONB Support**: Store flexible audit logs  
✅ **ENUM Types**: Built-in status fields  
✅ **Transactions**: Ensure payment data consistency  
✅ **Performance**: Optimized with indexes for large datasets  
✅ **Scalability**: Handles thousands of apartments  
✅ **Open Source**: No licensing costs  
✅ **Advanced Features**: Array types, full-text search  

### Database Tables
- **organizations** - Property management companies
- **apartments** - Apartment complexes
- **units** - Individual apartment units
- **tenants** - Tenant information and leases
- **payments** - All rent payments received
- **arrears** - Outstanding rent tracking
- **mpesa_transactions** - M-Pesa transaction records
- **users** - Staff and admin accounts
- **payment_methods** - Payment type definitions
- **audit_log** - System activity tracking

See `DATABASE_DESIGN.md` for complete schema documentation.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 14+
- PostgreSQL 12+
- npm

### Installation

```bash
# 1. Clone repository
cd /home/islam/Desktop/mngmt_sys

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your database credentials

# 4. Create database
createdb apartment_management
psql -U postgres -d apartment_management -f database/migrations.sql

# 5. Start server
npm run dev

# 6. Test
curl http://localhost:5000/api/health
```

Server runs on `http://localhost:5000`

---

## 📚 API Endpoints

All endpoints start with `/api`

### Organizations
- `GET /organizations` - List all organizations
- `POST /organizations` - Create organization
- `GET /organizations/:id` - Get organization details

### Apartments
- `GET /apartments/org/:organizationId` - List apartments
- `POST /apartments` - Create apartment
- `GET /apartments/:id/dashboard` - Apartment analytics

### Units
- `GET /units/apartment/:apartmentId` - List apartment units
- `POST /units` - Create unit
- `PUT /units/:id/status` - Update unit status

### Tenants
- `GET /tenants/unit/:unitId` - List unit tenants
- `POST /tenants` - Add tenant
- `PUT /tenants/:id` - Update tenant
- `GET /tenants/:id/payments` - Tenant payment history
- `GET /tenants/:id/arrears` - Tenant arrears

### Payments
- `POST /payments` - Record payment
- `GET /payments/tenant/:tenantId` - Payment history
- `POST /payments/mpesa-initiate` - Initiate M-Pesa payment
- `POST /payments/mpesa-callback` - M-Pesa webhook receiver

### Arrears
- `GET /arrears` - List all arrears
- `POST /arrears` - Create arrears record
- `GET /arrears/apartment/:id/summary` - Arrears summary
- `GET /arrears/outstanding/list` - Delinquent tenants
- `PUT /arrears/:id/penalty` - Apply penalty

### M-Pesa
- `GET /mpesa/transactions` - Transaction history
- `GET /mpesa/transactions/unmatched` - Unmatched transactions
- `POST /mpesa/process-transaction` - Manual transaction processing
- `GET /mpesa/summary` - Transaction summary

### Users
- `POST /users/login` - User authentication
- `POST /users` - Create user account

See `API_DOCUMENTATION.md` for complete endpoint reference.

---

## 🔌 M-Pesa Integration

### Setup Steps

1. Get credentials from [Safaricom Daraja](https://developer.safaricom.co.ke/)
2. Add to `.env`:
   ```
   MPESA_CONSUMER_KEY=your_key
   MPESA_CONSUMER_SECRET=your_secret
   MPESA_SHORTCODE=your_shortcode
   MPESA_PASSKEY=your_passkey
   MPESA_ENVIRONMENT=sandbox
   ```

3. Test with:
   ```bash
   curl -X POST http://localhost:5000/api/payments/mpesa-initiate \
     -H "Content-Type: application/json" \
     -d '{
       "phoneNumber": "+254712345678",
       "amount": 15000,
       "accountReference": "TENANT-001"
     }'
   ```

### How It Works

```
1. Customer receives STK Push to phone
2. Enters M-Pesa PIN
3. Payment processed
4. M-Pesa sends webhook to /api/mpesa/callback
5. System matches transaction to tenant
6. Payment recorded automatically
7. Arrears updated
8. Tenant receives confirmation SMS
```

---

## 📁 Project Structure

```
mngmt_sys/
├── src/
│   ├── config/
│   │   └── database.js           # PostgreSQL connection
│   ├── routes/
│   │   ├── organizations.js      # Organization endpoints
│   │   ├── apartments.js         # Apartment endpoints
│   │   ├── units.js              # Unit endpoints
│   │   ├── tenants.js            # Tenant endpoints
│   │   ├── payments.js           # Payment endpoints
│   │   ├── arrears.js            # Arrears endpoints
│   │   ├── users.js              # Auth endpoints
│   │   └── mpesa.js              # M-Pesa endpoints
│   └── server.js                 # Express app
├── database/
│   └── migrations.sql            # Database schema
├── package.json                  # Dependencies
├── .env.example                  # Environment template
├── README.md                     # This file
├── SETUP_GUIDE.md               # Detailed setup
├── DATABASE_DESIGN.md           # Schema documentation
└── API_DOCUMENTATION.md         # API reference
```

---

## 🔐 Authentication

All protected endpoints require JWT token in header:

```bash
Authorization: Bearer <token>
```

Get token via login:
```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "password"
  }'
```

---

## 📊 Example Usage

### Create Organization
```bash
curl -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Elite Properties",
    "email": "admin@elite.com",
    "phoneNumber": "+254712345678",
    "city": "Nairobi"
  }'
```

### Add Apartment
```bash
curl -X POST http://localhost:5000/api/apartments \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId": 1,
    "name": "Parkside Towers",
    "address": "123 Park Ave",
    "city": "Nairobi",
    "totalUnits": 50
  }'
```

### Register Tenant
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
    "monthlyRent": 20000
  }'
```

### Record Payment
```bash
curl -X POST http://localhost:5000/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": 1,
    "unitId": 1,
    "amount": 20000,
    "paymentDate": "2024-02-01",
    "paymentMethodId": 1,
    "monthCovered": "2024-02",
    "referenceNumber": "CHK-001"
  }'
```

---

## 🛠️ Development

### Commands

```bash
# Install dependencies
npm install

# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# Run database migrations
npm run migrate

# Seed test data
npm run seed
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=apartment_management
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password

# Server
NODE_ENV=development
PORT=5000

# JWT
JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRE=7d

# M-Pesa
MPESA_CONSUMER_KEY=key
MPESA_CONSUMER_SECRET=secret
MPESA_SHORTCODE=shortcode
MPESA_PASSKEY=passkey
MPESA_ENVIRONMENT=sandbox
```

---

## 📈 Scalability

This system is designed to handle:
- ✅ Hundreds of apartment complexes
- ✅ Thousands of units
- ✅ Tens of thousands of tenants
- ✅ Millions of transactions
- ✅ Real-time M-Pesa payment processing

### Performance Optimizations
- Database indexes on frequently queried fields
- Connection pooling for database
- Query optimization for large datasets
- Caching ready (future implementation)

---

## 🔒 Security

- **Passwords**: Hashed with bcryptjs
- **Authentication**: JWT tokens with expiration
- **Authorization**: Role-based access control
- **Audit Trail**: Complete activity logging
- **Data Validation**: Input validation on all endpoints
- **SQL Injection Protection**: Parameterized queries

---

## 📞 Support

### Documentation
- `SETUP_GUIDE.md` - Detailed installation and configuration
- `DATABASE_DESIGN.md` - Complete database schema
- `API_DOCUMENTATION.md` - Full API reference

### Resources
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [M-Pesa Daraja](https://developer.safaricom.co.ke/)
- [JWT Introduction](https://jwt.io/)

---

## 📋 Future Enhancements

- [ ] Frontend React/Vue dashboard
- [ ] SMS notifications for tenants
- [ ] Email reports and reminders
- [ ] Advanced analytics and charts
- [ ] Tenant portal for payment tracking
- [ ] Maintenance request system
- [ ] Document management (lease agreements)
- [ ] Mobile app for property managers
- [ ] Bank account integration
- [ ] API rate limiting and monitoring

---

## 📄 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 🎉 Get Started!

```bash
# Clone repo
cd /home/islam/Desktop/mngmt_sys

# Install and run
npm install
npm run dev

# Visit
http://localhost:5000/api/health
```

Happy apartment managing! 🏠
