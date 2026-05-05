# 📚 Apartment Management System - Documentation Index

Welcome! This is your complete guide to the apartment management system backend.

---

## 🎯 Where to Start

### First Time Setup? Start Here:
1. **[README.md](README.md)** - Project overview & quick start (5 min read)
2. **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed installation instructions
3. Run: `npm install` → Setup database → `npm run dev`

### Want to Understand the System?
1. **[DATABASE_DESIGN.md](DATABASE_DESIGN.md)** - Database schema & tables
2. **[ARCHITECTURE.md](ARCHITECTURE.md)** - System diagrams & flows
3. **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Complete overview

### Ready to Use the API?
1. **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - All endpoints reference
2. **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Common tasks & queries
3. Start making API calls!

---

## 📖 Documentation Files

### 🚀 Getting Started
| File | Content | Time |
|------|---------|------|
| [README.md](README.md) | Project features, tech stack, quick start | 5 min |
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Detailed setup, environment, M-Pesa config | 15 min |

### 💾 Database & System Design
| File | Content | Time |
|------|---------|------|
| [DATABASE_DESIGN.md](DATABASE_DESIGN.md) | 10 tables, relationships, indexes, queries | 20 min |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System diagrams, flows, lifecycle, scaling | 15 min |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Complete system overview & use cases | 20 min |

### 📡 API Reference
| File | Content | Time |
|------|---------|------|
| [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | 20+ endpoints with examples | 30 min |
| [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Quick commands & common tasks | 10 min |

### 📋 This File
| File | Content | Time |
|------|---------|------|
| [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md) | Navigation & overview | 5 min |

---

## 🔍 Quick Navigation

### By Topic

**Project Setup & Configuration**
- Environment variables: [SETUP_GUIDE.md](SETUP_GUIDE.md#environment-configuration)
- Database setup: [SETUP_GUIDE.md](SETUP_GUIDE.md#installation-steps)
- M-Pesa configuration: [SETUP_GUIDE.md](SETUP_GUIDE.md#m-pesa-integration-setup)

**Database & Data**
- Table structure: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#core-tables)
- Entity relationships: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#key-relationships)
- Indexes & performance: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#indexes-for-performance)
- Sample queries: [QUICK_REFERENCE.md](QUICK_REFERENCE.md#-common-sql-queries)

**API Endpoints**
- Organizations: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#organizations-api)
- Apartments: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#apartments-api)
- Units: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#units-api)
- Tenants: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#tenants-api)
- Payments: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#payments-api)
- Arrears: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#arrears-api)
- M-Pesa: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#m-pesa-integration-api)
- Users: [API_DOCUMENTATION.md](API_DOCUMENTATION.md#users-api)

**System Architecture**
- System overview: [ARCHITECTURE.md](ARCHITECTURE.md#system-architecture-overview)
- M-Pesa flow: [ARCHITECTURE.md](ARCHITECTURE.md#m-pesa-payment-flow)
- Database relationships: [ARCHITECTURE.md](ARCHITECTURE.md#database-schema-relationships)
- Request/response: [ARCHITECTURE.md](ARCHITECTURE.md#api-requestresponse-flow)

**Common Tasks**
- Getting started: [README.md](README.md#-quick-start)
- Installation: [SETUP_GUIDE.md](SETUP_GUIDE.md#installation-steps)
- Common API calls: [QUICK_REFERENCE.md](QUICK_REFERENCE.md#-key-api-endpoints)
- Troubleshooting: [QUICK_REFERENCE.md](QUICK_REFERENCE.md#-troubleshooting)

---

## 🎓 Learning Paths

### Path 1: Quick Implementation (30 minutes)
For: "I just want to get it running"
1. Read: [README.md](README.md) (5 min)
2. Follow: [SETUP_GUIDE.md](SETUP_GUIDE.md#installation-steps) (15 min)
3. Test: Run health check (5 min)
4. Reference: [QUICK_REFERENCE.md](QUICK_REFERENCE.md) while coding (5 min)

### Path 2: Full Understanding (1.5 hours)
For: "I want to understand the complete system"
1. Read: [README.md](README.md) (5 min)
2. Study: [DATABASE_DESIGN.md](DATABASE_DESIGN.md) (20 min)
3. Review: [ARCHITECTURE.md](ARCHITECTURE.md) (15 min)
4. Learn: [API_DOCUMENTATION.md](API_DOCUMENTATION.md) (30 min)
5. Practice: [QUICK_REFERENCE.md](QUICK_REFERENCE.md) samples (20 min)

### Path 3: Development Ready (2 hours)
For: "I need to modify and extend the system"
1. Complete Path 2
2. Study: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) (20 min)
3. Code walkthrough: Review src/ files (15 min)
4. Setup M-Pesa: [SETUP_GUIDE.md](SETUP_GUIDE.md#m-pesa-integration-setup) (15 min)

---

## 📊 System Overview at a Glance

### Database Layers
```
Organizations (Landlords)
    ↓
Apartments (Complexes)
    ↓
Units (A101, A102, etc)
    ↓
Tenants (John Doe, etc)
    ↓
Payments & Arrears
```

### Key Features
✅ Multi-apartment management  
✅ Tenant lifecycle tracking  
✅ Rent payment recording  
✅ M-Pesa integration  
✅ Arrears monitoring  
✅ Real-time analytics  

### Technology Stack
- **Framework**: Express.js (Node.js)
- **Database**: PostgreSQL
- **Auth**: JWT
- **Payment**: M-Pesa API

---

## 🚀 Common Tasks & Where to Find Them

| Task | File | Section |
|------|------|---------|
| Install system | [SETUP_GUIDE.md](SETUP_GUIDE.md) | Installation Steps |
| Create organization | [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Create Organization |
| Add apartment | [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Create Apartment |
| Register tenant | [API_DOCUMENTATION.md](API_DOCUMENTATION.md#tenants-api) | POST /tenants |
| Record payment | [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Record Payment |
| Check arrears | [API_DOCUMENTATION.md](API_DOCUMENTATION.md#arrears-api) | GET /arrears |
| Setup M-Pesa | [SETUP_GUIDE.md](SETUP_GUIDE.md#m-pesa-integration-setup) | M-Pesa Integration |
| Query database | [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Common SQL Queries |
| Understand M-Pesa flow | [ARCHITECTURE.md](ARCHITECTURE.md) | M-Pesa Payment Flow |
| Get API endpoints | [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | All sections |
| Troubleshoot issues | [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Troubleshooting |

---

## 📝 File Structure Reference

```
mngmt_sys/
├── README.md                    ← START HERE!
├── SETUP_GUIDE.md              ← How to install
├── DATABASE_DESIGN.md          ← Database schema
├── API_DOCUMENTATION.md        ← API reference
├── ARCHITECTURE.md             ← System diagrams
├── PROJECT_SUMMARY.md          ← Complete overview
├── QUICK_REFERENCE.md          ← Common tasks
├── DOCUMENTATION_INDEX.md      ← This file
│
├── package.json                ← Dependencies
├── .env.example                ← Configuration template
│
├── src/
│   ├── server.js              ← Main application
│   ├── config/database.js     ← Database connection
│   └── routes/                ← API routes
│       ├── organizations.js
│       ├── apartments.js
│       ├── units.js
│       ├── tenants.js
│       ├── payments.js
│       ├── arrears.js
│       ├── users.js
│       └── mpesa.js
│
└── database/
    ├── migrations.sql         ← Database schema
    └── seed.sql               ← Sample data
```

---

## 🔑 Key Concepts

### Organizations
Container for properties. One company can manage multiple apartments.  
**File**: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#1-organizations-table)

### Apartments
Physical apartment complexes with multiple units.  
**File**: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#2-apartments-table)

### Units
Individual apartment rooms/spaces (A101, A102, B201, etc).  
**File**: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#3-units-table)

### Tenants
People living in units with lease information.  
**File**: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#4-tenants-table)

### Payments
Rent payments recorded with status and reference.  
**File**: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#5-payments-table)

### Arrears
Outstanding rent tracking per tenant per month.  
**File**: [DATABASE_DESIGN.md](DATABASE_DESIGN.md#8-arrears-table)

### M-Pesa Integration
Automatic payment matching and recording.  
**File**: [ARCHITECTURE.md](ARCHITECTURE.md#m-pesa-payment-flow)

---

## 🎯 Quick Commands

```bash
# Start server
npm run dev

# Run migrations
psql -U postgres -d apartment_management -f database/migrations.sql

# Load sample data
psql -U postgres -d apartment_management -f database/seed.sql

# Connect to database
psql -U postgres -d apartment_management

# Test API
curl http://localhost:5000/api/health
```

---

## 📞 Support Resources

- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Express.js Guide**: https://expressjs.com/
- **M-Pesa Daraja**: https://developer.safaricom.co.ke/
- **JWT Basics**: https://jwt.io/
- **Node.js**: https://nodejs.org/docs/

---

## ✅ Verification Checklist

After setup, verify:
- [ ] `npm install` completed
- [ ] `.env` configured
- [ ] PostgreSQL database created
- [ ] Migrations run successfully
- [ ] Server starts: `npm run dev`
- [ ] Health check passes: `curl http://localhost:5000/api/health`
- [ ] Can access database: `psql ... -d apartment_management`

---

## 🎉 Next Steps

1. **Start Here**: Read [README.md](README.md)
2. **Then**: Follow [SETUP_GUIDE.md](SETUP_GUIDE.md)
3. **Learn**: Study [DATABASE_DESIGN.md](DATABASE_DESIGN.md)
4. **Code**: Reference [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
5. **Build**: Create frontend dashboard

---

## 📚 Document Sizes & Read Times

| Document | Size | Read Time | Depth |
|----------|------|-----------|-------|
| README.md | 8 KB | 5 min | Overview |
| QUICK_REFERENCE.md | 12 KB | 10 min | Practical |
| SETUP_GUIDE.md | 15 KB | 15 min | Detailed |
| DATABASE_DESIGN.md | 20 KB | 20 min | Complete |
| ARCHITECTURE.md | 18 KB | 15 min | Diagrams |
| API_DOCUMENTATION.md | 25 KB | 30 min | Reference |
| PROJECT_SUMMARY.md | 22 KB | 20 min | Comprehensive |

---

## 🔄 How Documents Link Together

```
README.md (Start)
    ↓ Points to →
SETUP_GUIDE.md (Install)
    ↓ Explains →
DATABASE_DESIGN.md (Schema)
    ↓ Used by →
API_DOCUMENTATION.md (Endpoints)
    ↓ Illustrated by →
ARCHITECTURE.md (Diagrams)
    ↓ Summarized in →
PROJECT_SUMMARY.md (Complete)
    ↓ Quick access →
QUICK_REFERENCE.md (Commands)
    ↓ Navigation →
DOCUMENTATION_INDEX.md (This file)
```

---

## 💡 Pro Tips

1. **For quick answers**: Use [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
2. **For implementation**: Use [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
3. **For understanding**: Use [DATABASE_DESIGN.md](DATABASE_DESIGN.md)
4. **For visual learners**: Use [ARCHITECTURE.md](ARCHITECTURE.md)
5. **For troubleshooting**: Use [SETUP_GUIDE.md](SETUP_GUIDE.md#troubleshooting)

---

## 🎓 Reading Order by Role

### System Administrator
1. [README.md](README.md)
2. [SETUP_GUIDE.md](SETUP_GUIDE.md)
3. [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

### Backend Developer
1. [README.md](README.md)
2. [DATABASE_DESIGN.md](DATABASE_DESIGN.md)
3. [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
4. [ARCHITECTURE.md](ARCHITECTURE.md)

### Frontend Developer
1. [README.md](README.md)
2. [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
3. [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

### DevOps/Infrastructure
1. [SETUP_GUIDE.md](SETUP_GUIDE.md)
2. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Deployment section
3. [ARCHITECTURE.md](ARCHITECTURE.md)

---

## ✨ Final Notes

This is a **production-ready** system with:
✅ Complete API documentation  
✅ Full database schema  
✅ M-Pesa integration ready  
✅ Security best practices  
✅ Sample data included  
✅ Deployment guides  

**You're all set to build!** 🚀

---

Last Updated: May 5, 2026
Version: 1.0
