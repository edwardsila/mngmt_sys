# Quick Reference Guide

## 🚀 Getting Started (5 minutes)

### 1. Install & Setup
```bash
cd /home/islam/Desktop/mngmt_sys
npm install
cp .env.example .env
# Edit .env with your database info
```

### 2. Database Setup
```bash
createdb apartment_management
psql -U postgres -d apartment_management -f database/migrations.sql
```

### 3. Run Server
```bash
npm run dev
# Server running on http://localhost:5000
```

### 4. Test
```bash
curl http://localhost:5000/api/health
# {"status":"OK","message":"Apartment Management System is running"}
```

---

## 📊 Database Tables Quick Reference

| Table | Columns | Purpose |
|-------|---------|---------|
| **organizations** | id, name, email, phone, address, city, country | Property management companies |
| **apartments** | id, org_id, name, address, city, total_units | Apartment complexes |
| **units** | id, apt_id, unit_number, floor, beds, baths, rent, status | Individual units (A101, A102, etc) |
| **tenants** | id, unit_id, name, email, phone, mpesa_phone, lease dates, rent | Tenant profiles |
| **payments** | id, tenant_id, unit_id, amount, date, method_id, month_covered, status | Rent payments |
| **arrears** | id, tenant_id, unit_id, month_due, amount_due, paid, outstanding | Outstanding rent |
| **mpesa_transactions** | id, receipt, phone, amount, date, status, matched_payment_id | M-Pesa transactions |
| **payment_methods** | id, name, code | M-Pesa, Bank, Cash, Check |
| **users** | id, org_id, username, email, password_hash, role | Staff/admin accounts |
| **audit_log** | id, user_id, action, entity_type, entity_id, values | Activity tracking |

---

## 🔗 Key API Endpoints

### Authentication
```bash
# Login
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'
```

### Create Organization
```bash
curl -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Elite Properties",
    "email":"admin@elite.com",
    "phoneNumber":"+254712345678",
    "city":"Nairobi"
  }'
```

### Create Apartment
```bash
curl -X POST http://localhost:5000/api/apartments \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId":1,
    "name":"Parkside Towers",
    "address":"123 Park Ave",
    "city":"Nairobi",
    "totalUnits":50
  }'
```

### Create Units (Bulk)
```bash
for i in {1..20}; do
  curl -X POST http://localhost:5000/api/units \
    -H "Content-Type: application/json" \
    -d "{
      \"apartmentId\":1,
      \"unitNumber\":\"A$i\",
      \"floorNumber\":$((i/5+1)),
      \"bedrooms\":2,
      \"bathrooms\":1,
      \"monthlyRent\":15000
    }"
done
```

### Add Tenant
```bash
curl -X POST http://localhost:5000/api/tenants \
  -H "Content-Type: application/json" \
  -d '{
    "unitId":1,
    "firstName":"John",
    "lastName":"Doe",
    "phoneNumber":"+254712345670",
    "mpesaPhone":"+254712345670",
    "leaseStartDate":"2024-01-15",
    "leaseEndDate":"2025-01-15",
    "monthlyRent":15000
  }'
```

### Record Payment
```bash
curl -X POST http://localhost:5000/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId":1,
    "unitId":1,
    "amount":15000,
    "paymentDate":"2024-02-01",
    "paymentMethodId":1,
    "monthCovered":"2024-02",
    "referenceNumber":"CHK-001"
  }'
```

### Get Apartment Dashboard
```bash
curl http://localhost:5000/api/apartments/1/dashboard
```

### Get Outstanding Arrears
```bash
curl http://localhost:5000/api/arrears?status=outstanding
```

### Initiate M-Pesa Payment
```bash
curl -X POST http://localhost:5000/api/payments/mpesa-initiate \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber":"+254712345678",
    "amount":15000,
    "accountReference":"TENANT-001"
  }'
```

---

## 📁 Project Files Overview

```
mngmt_sys/
├── README.md                   ← Start here! Project overview
├── SETUP_GUIDE.md             ← Detailed installation
├── DATABASE_DESIGN.md         ← Complete schema docs
├── API_DOCUMENTATION.md       ← All endpoints reference
├── ARCHITECTURE.md            ← System diagrams
├── PROJECT_SUMMARY.md         ← Complete overview
├── QUICK_REFERENCE.md         ← This file
├── package.json               ← Dependencies
├── .env.example               ← Configuration template
├── src/
│   ├── server.js             ← Main app
│   ├── config/database.js    ← DB connection
│   └── routes/               ← API endpoints
│       ├── organizations.js
│       ├── apartments.js
│       ├── units.js
│       ├── tenants.js
│       ├── payments.js
│       ├── arrears.js
│       ├── users.js
│       └── mpesa.js
└── database/
    ├── migrations.sql        ← Schema (run first!)
    └── seed.sql              ← Sample data
```

---

## 🔑 Database Status Fields

### Unit Status
- `available` - Ready for occupancy
- `occupied` - Tenant currently living there
- `maintenance` - Undergoing repairs

### Tenant Status
- `active` - Current tenant
- `inactive` - Former tenant
- `evicted` - Evicted tenant

### Payment Status
- `pending` - Not yet confirmed
- `confirmed` - Payment received
- `failed` - Payment failed
- `refunded` - Payment refunded

### Arrears Status
- `outstanding` - No payment made
- `partially_paid` - Some payment made
- `paid` - Full amount paid

### M-Pesa Status
- `completed` - Transaction successful
- `failed` - Transaction failed
- `pending` - Awaiting processing

---

## 💾 Common SQL Queries

### Get Occupancy Rate by Apartment
```sql
SELECT 
  a.name,
  COUNT(u.id) as total_units,
  SUM(CASE WHEN u.status = 'occupied' THEN 1 ELSE 0 END) as occupied,
  ROUND(100.0 * SUM(CASE WHEN u.status = 'occupied' THEN 1 ELSE 0 END) / COUNT(u.id), 1) as occupancy_rate
FROM apartments a
LEFT JOIN units u ON a.id = u.apartment_id
GROUP BY a.id, a.name;
```

### Get All Outstanding Payments
```sql
SELECT 
  t.first_name || ' ' || t.last_name as tenant,
  u.unit_number,
  a.name as apartment,
  ar.amount_outstanding,
  ar.penalty_amount,
  t.mpesa_phone
FROM arrears ar
JOIN tenants t ON ar.tenant_id = t.id
JOIN units u ON ar.unit_id = u.id
JOIN apartments a ON u.apartment_id = a.id
WHERE ar.status IN ('outstanding', 'partially_paid')
ORDER BY ar.amount_outstanding DESC;
```

### Get Monthly Revenue
```sql
SELECT 
  DATE_TRUNC('month', p.payment_date) as month,
  COUNT(DISTINCT p.tenant_id) as paying_tenants,
  SUM(p.amount) as total_revenue
FROM payments p
WHERE p.status = 'confirmed'
GROUP BY DATE_TRUNC('month', p.payment_date)
ORDER BY month DESC;
```

### Get Tenant Payment History
```sql
SELECT 
  p.payment_date,
  p.amount,
  pm.name as method,
  p.month_covered,
  p.status
FROM payments p
JOIN payment_methods pm ON p.payment_method_id = pm.id
WHERE p.tenant_id = 1
ORDER BY p.payment_date DESC;
```

### Get Unmatched M-Pesa Transactions
```sql
SELECT 
  id,
  mpesa_receipt_number,
  phone_number,
  amount,
  transaction_date,
  status
FROM mpesa_transactions
WHERE matched_payment_id IS NULL
ORDER BY transaction_date DESC;
```

---

## 🛠️ Environment Variables

```bash
# Database Configuration
DATABASE_HOST=localhost              # PostgreSQL server
DATABASE_PORT=5432                   # PostgreSQL port
DATABASE_NAME=apartment_management   # Database name
DATABASE_USER=postgres               # DB user
DATABASE_PASSWORD=your_password      # DB password

# Server Configuration
NODE_ENV=development                 # development or production
PORT=5000                            # Server port

# JWT Configuration
JWT_SECRET=your_secret_key_here     # Min 32 characters!
JWT_EXPIRE=7d                        # Token expiration

# M-Pesa Configuration (from Safaricom Daraja)
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_SHORTCODE=your_shortcode
MPESA_PASSKEY=your_passkey
MPESA_ENVIRONMENT=sandbox            # sandbox or production
```

---

## 📊 Sample Data

Load test data with:
```bash
psql -U postgres -d apartment_management -f database/seed.sql
```

Includes:
- ✅ 1 organization
- ✅ 3 apartments
- ✅ 20 units
- ✅ 10 tenants
- ✅ Sample payments & arrears
- ✅ M-Pesa transactions

---

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check if PostgreSQL is running
psql -U postgres -d apartment_management
# If error, start PostgreSQL
pg_ctl -D /usr/local/var/postgres start  # macOS
sudo service postgresql start             # Linux
```

### Port Already in Use
```bash
# Change port in .env
PORT=5001

# Or kill process
lsof -i :5000
kill -9 <PID>
```

### M-Pesa Webhook Not Working
- Ensure callback URL is public (not localhost)
- Check MPESA_ENVIRONMENT matches your credentials
- Verify firewall allows incoming webhooks
- Check server logs for errors

### JWT Token Expired
```bash
# Get new token
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'
```

---

## 📈 Performance Tips

1. **Database Indexing** - Indexes already added to frequent queries
2. **Connection Pooling** - Set max 20 connections in pool
3. **Query Optimization** - Use specific fields in SELECT
4. **Caching** - Add Redis for session/cache storage (future)
5. **Rate Limiting** - Implement express-rate-limit (future)

---

## 🔐 Security Checklist

- ✅ Change default JWT_SECRET (min 32 chars)
- ✅ Use strong database password
- ✅ Enable HTTPS in production
- ✅ Set NODE_ENV=production
- ✅ Validate all inputs
- ✅ Use parameterized queries (already done)
- ✅ Enable audit logging (already done)
- ✅ Regular backups (recommended)

---

## 📞 Need Help?

- **Setup Issues**: See `SETUP_GUIDE.md`
- **API Questions**: See `API_DOCUMENTATION.md`
- **Database Schema**: See `DATABASE_DESIGN.md`
- **System Architecture**: See `ARCHITECTURE.md`
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **M-Pesa Integration**: https://developer.safaricom.co.ke/

---

## ✅ Deployment Checklist

Before going live:

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database backed up
- [ ] HTTPS/SSL enabled
- [ ] M-Pesa production credentials set
- [ ] JWT_SECRET changed to secure value
- [ ] NODE_ENV set to production
- [ ] Rate limiting enabled
- [ ] Logging configured
- [ ] Monitoring alerts set up
- [ ] Backup strategy in place
- [ ] Firewall rules configured

---

## 🎉 Ready to Go!

Your system is fully operational. Start the server and begin managing apartments!

```bash
cd /home/islam/Desktop/mngmt_sys
npm run dev
```

Visit: http://localhost:5000/api/health
