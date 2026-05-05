# 🎯 NEXT STEPS - Getting Your System Running

## Your Project is Ready! Here's What to Do Now

---

## Step 1: Initial Setup (5 minutes)

### 1.1 Navigate to your project
```bash
cd /home/islam/Desktop/mngmt_sys
```

### 1.2 Install dependencies
```bash
npm install
```

Expected output:
```
added 125 packages in 2m
```

### 1.3 Copy environment configuration
```bash
cp .env.example .env
```

---

## Step 2: Database Setup (5 minutes)

### 2.1 Create PostgreSQL database
```bash
createdb apartment_management
```

Or if using psql:
```bash
psql -U postgres
# Inside psql:
CREATE DATABASE apartment_management;
\q
```

### 2.2 Run database migrations (create tables)
```bash
psql -U postgres -d apartment_management -f database/migrations.sql
```

Expected output:
```
CREATE TYPE
CREATE TABLE
CREATE INDEX
...
(no more errors = success!)
```

### 2.3 Verify database was created
```bash
psql -U postgres -d apartment_management -c "\dt"
```

You should see these tables:
```
organizations, apartments, units, tenants, 
payments, arrears, mpesa_transactions, 
payment_methods, users, audit_log
```

---

## Step 3: Load Sample Data (Optional but Recommended)

```bash
psql -U postgres -d apartment_management -f database/seed.sql
```

This loads:
- 1 test organization
- 3 test apartments
- 20 test units
- 10 test tenants
- Sample payment records
- M-Pesa transaction examples

Perfect for testing!

---

## Step 4: Start the Server (2 minutes)

### Development Mode (auto-reload)
```bash
npm run dev
```

Expected output:
```
Apartment Management System running on port 5000
```

### Test the Server
Open a new terminal:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"status":"OK","message":"Apartment Management System is running"}
```

---

## Step 5: Test the API (10 minutes)

### 5.1 Create an Organization
```bash
curl -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -d '{
    "name":"My Properties",
    "email":"admin@myprops.com",
    "phoneNumber":"+254712345678",
    "city":"Nairobi"
  }'
```

### 5.2 View Your Organization
```bash
curl http://localhost:5000/api/organizations
```

### 5.3 Create an Apartment
```bash
curl -X POST http://localhost:5000/api/apartments \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId":1,
    "name":"My Apartment",
    "address":"123 Main St",
    "city":"Nairobi",
    "totalUnits":10
  }'
```

**Great! Your API is working!**

---

## Step 6: Configuration (10 minutes)

### 6.1 Edit .env file
```bash
nano .env
```

Or use your editor to update:

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=apartment_management
DATABASE_USER=postgres
DATABASE_PASSWORD=your_database_password

# Server
NODE_ENV=development
PORT=5000

# JWT
JWT_SECRET=your_secret_key_here_at_least_32_characters_long
JWT_EXPIRE=7d

# M-Pesa (optional for now)
MPESA_CONSUMER_KEY=optional_for_testing
MPESA_CONSUMER_SECRET=optional_for_testing
MPESA_SHORTCODE=optional_for_testing
MPESA_PASSKEY=optional_for_testing
MPESA_ENVIRONMENT=sandbox
```

### 6.2 Save and restart server
```bash
npm run dev
```

---

## Step 7: Read Documentation (30 minutes)

Now that you have everything running, learn how to use it:

1. **[README.md](README.md)** - 5 min
   - Project overview
   - Features summary

2. **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - 10 min
   - Common API calls
   - Database queries

3. **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - 15 min
   - All endpoints explained
   - Request/response formats

---

## Step 8: Build Your Frontend (Next)

Now that the backend is running, you can build a frontend dashboard:

### Recommended Stack
- **React** or **Vue.js** for UI
- **Axios** or **Fetch API** for HTTP
- **TailwindCSS** for styling
- **React Router** for navigation

### Example Frontend Setup
```bash
npx create-react-app apartment-dashboard
cd apartment-dashboard
npm install axios react-router-dom
npm start
```

### Connect to Backend
```javascript
const API_BASE_URL = 'http://localhost:5000/api';

// Example: Fetch organizations
fetch(`${API_BASE_URL}/organizations`)
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## Step 9: Configure M-Pesa (When Ready)

### Get Credentials
1. Visit: https://developer.safaricom.co.ke/
2. Sign up for developer account
3. Create a new app
4. Get:
   - Consumer Key
   - Consumer Secret
   - Short Code
   - Pass Key

### Update .env
```bash
MPESA_CONSUMER_KEY=your_consumer_key
MPESA_CONSUMER_SECRET=your_consumer_secret
MPESA_SHORTCODE=your_shortcode
MPESA_PASSKEY=your_passkey
MPESA_ENVIRONMENT=sandbox  # Use sandbox for testing first
```

### Test Payment Flow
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

## Step 10: Deploy to Production (When Ready)

### Choose Platform
- AWS (EC2 + RDS)
- DigitalOcean (Droplet + PostgreSQL)
- Heroku (easy for startups)
- Railway
- Render

### Basic Deployment Steps
1. Push code to GitHub
2. Setup production database
3. Configure environment variables
4. Deploy using platform tools
5. Setup SSL/HTTPS
6. Configure M-Pesa callback URL
7. Enable monitoring

See: [SETUP_GUIDE.md](SETUP_GUIDE.md) - Production Deployment section

---

## Troubleshooting

### Problem: `npm install` fails
**Solution**: 
- Ensure Node.js is installed: `node -v`
- Try: `npm cache clean --force` then `npm install`

### Problem: Database connection error
**Solution**:
- Check PostgreSQL is running
- Verify DATABASE_URL in .env
- Check credentials are correct

### Problem: Port 5000 already in use
**Solution**:
- Change PORT in .env
- Or kill process: `lsof -i :5000` then `kill -9 <PID>`

### Problem: API returns 404
**Solution**:
- Verify URL is correct
- Check server is running: `npm run dev`
- Verify database was created

See: [QUICK_REFERENCE.md](QUICK_REFERENCE.md#-troubleshooting) for more help

---

## Essential Commands Reference

```bash
# Development
npm run dev                          # Start with auto-reload

# Database
psql -U postgres                     # Connect to PostgreSQL
\dt                                  # List all tables
\d table_name                        # Show table structure
SELECT * FROM organizations;         # View data

# Environment
cp .env.example .env                 # Setup environment
nano .env                            # Edit configuration

# Testing
curl http://localhost:5000/api/health    # Test server
```

---

## Project Documentation Index

| File | Purpose | Read Time |
|------|---------|-----------|
| README.md | Quick overview | 5 min |
| SETUP_GUIDE.md | Installation guide | 15 min |
| DATABASE_DESIGN.md | Schema reference | 20 min |
| API_DOCUMENTATION.md | Endpoints reference | 30 min |
| QUICK_REFERENCE.md | Common tasks | 10 min |
| ARCHITECTURE.md | System design | 15 min |

---

## What You Have Now

✅ Complete backend API  
✅ PostgreSQL database  
✅ 20+ working endpoints  
✅ M-Pesa integration ready  
✅ Sample data for testing  
✅ Complete documentation  
✅ Production-ready code  

---

## What's Next?

1. **Today**: Get everything running (30 min)
2. **This Week**: Build frontend dashboard (3-5 days)
3. **Next Week**: Setup M-Pesa & test payments (1-2 days)
4. **Next Month**: Deploy to production (1-2 days)

---

## Questions?

- **Setup Issues**: See [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **API Questions**: See [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Database Help**: See [DATABASE_DESIGN.md](DATABASE_DESIGN.md)
- **Quick Answers**: See [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
- **System Overview**: See [README.md](README.md)

---

## 🎉 You're Ready!

Your apartment management system is fully functional and ready to use.

### Start Now:
```bash
cd /home/islam/Desktop/mngmt_sys
npm install
npm run dev
```

### Then Visit:
```
http://localhost:5000/api/health
```

**Happy coding!** 🚀

---

Last Updated: May 5, 2026
