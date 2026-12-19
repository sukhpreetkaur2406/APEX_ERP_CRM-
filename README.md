# 🚀 Apex ERP CRM — Enterprise Management Platform
> **Academic Minor Project**  
> **Author / Developer:** Sukhpreet Kaur  
> **Tech Stack:** React 18, Vite, Ant Design 5, Node.js, Express, Dual Database Persistence, Recharts

---

## 📌 Executive Summary
**Apex ERP CRM** is a modern, high-performance Full-Stack Enterprise Resource Planning (ERP) and Customer Relationship Management (CRM) platform. It provides end-to-end automation for customer lifecycle management, estimates/quotes, itemized invoicing, payment reconciliations, business expenditures, catalog pricing, and financial analytics.

Inspired by open-source systems like *Idurar ERP CRM*, **Apex ERP CRM** replicates every core dashboard metric and workflow while resolving architectural bottlenecks (such as hard MongoDB dependencies, deprecated PhantomJS/html-pdf rendering, and missing catalog/expense integrations).

---

## ✨ Features & Architecture Comparison

| Feature | Legacy System (Idurar ERP) | Apex ERP CRM (Our Enhanced Solution) |
|---|---|---|
| **Database Architecture** | Hard dependency on external MongoDB; crashes immediately if `mongod` is absent | **Dual-Engine Auto-Fallback**: Supports MongoDB Atlas via `.env` AND automatically falls back to an embedded persistent JSON store with realistic initial data |
| **Dashboard Layout** | 4 stat cards, 2 percentage bars, customer card, 2 recent tables | Exact replica of all 4 stat cards, 2 preview cards, customer card, and recent tables + **Interactive Financial Performance & Cash Flow Charts** |
| **PDF Generation** | Relies on deprecated `html-pdf` (PhantomJS), which crashes on modern macOS ARM64 / M-series chips | High-resolution modern HTML5 printable templates with clean client-side print & PDF export |
| **Quote-to-Invoice Conversion** | Fragmented manual re-entry | **1-Click Conversion**: Converts accepted quotes directly to active invoices, preserving line items, tax, and customer associations |
| **Payment & Balance Tracking** | Manual calculation | **Real-Time Recalculation**: Recording a payment automatically updates paid totals, remaining balance, and shifts invoice status (`unpaid` → `partially paid` → `paid`) |
| **Product & Services Catalog** | Absent from standard views | **Integrated Catalog**: Pre-saved item rates, SKUs, and service packages that auto-fill invoices and quotes |
| **Expense Tracking** | Not included | **Overhead & Expense Management**: Track AWS infrastructure, rent, marketing, and licenses with P&L calculation |
| **Evaluation / Demo Readiness** | Requires manual setup scripts or Mongo seed steps | **Instant 1-Click Demo Login** (`admin@admin.com` / `admin123`) with pre-seeded clients, invoices, quotes, and metrics |

---

## 🏗️ Project Structure

```text
project_minor/
├── backend/
│   ├── data/                   # Persistent local database store (db.json)
│   ├── src/
│   │   ├── app.js              # Express app setup, CORS, compression
│   │   ├── controllers/        # Modular controllers (client, invoice, quote, payment, dashboard, etc.)
│   │   ├── database/
│   │   │   ├── db.js           # Smart dual database adapter (MongoDB + Local JSON)
│   │   │   └── seedData.js     # Realistic demo dataset
│   │   ├── middlewares/        # JWT auth verification, error handler
│   │   └── routes/             # RESTful API routes
│   ├── .env                    # Environment variables
│   ├── package.json
│   └── server.js               # Backend entry point
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios client with interceptors
│   │   ├── components/
│   │   │   ├── Dashboard/      # SummaryCard, PreviewCard, CustomerPreviewCard, RecentTable, RevenueChart
│   │   │   └── Layout/         # Responsive Sidebar, Header, AppLayout
│   │   ├── context/            # AuthContext, AppContext (currency, settings)
│   │   ├── pages/
│   │   │   ├── Customers/      # Customer directory, 360 profile drawer
│   │   │   ├── Invoices/       # Invoices list, creation form, printable invoice detail
│   │   │   ├── Quotes/         # Quotes list, form, 1-click conversion
│   │   │   ├── Payments/       # Payment records & collection modal
│   │   │   ├── Products/       # Catalog & services inventory
│   │   │   ├── Expenses/       # Overhead expense tracking
│   │   │   ├── Taxes/          # Tax rates management
│   │   │   ├── PaymentModes/   # Banking & payment methods
│   │   │   ├── Settings/       # Company & finance configuration
│   │   │   ├── Login.jsx       # Auth login with demo credentials shortcut
│   │   │   └── About.jsx       # System specification
│   │   ├── App.jsx             # React Router and Ant Design theme
│   │   ├── index.css           # Modern styling and print stylesheets
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Vite config with API proxy to port 8888
├── package.json                # Root runner scripts (concurrently)
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher (Tested on Node v20)
- **npm**: v9.0.0 or higher

### 1. Install Dependencies
Run the following commands in the project directory:

```bash
# In the root project folder:
npm install

# In backend:
cd backend && npm install

# In frontend:
cd ../frontend && npm install
```

### 2. Start Backend and Frontend Simultaneously
From the project root:
```bash
npm run dev
```

*Or start them in separate terminals:*
```bash
# Terminal 1 - Backend API:
cd backend
npm run dev
# (Runs on http://localhost:8888)

# Terminal 2 - Frontend App:
cd frontend
npm run dev
# (Runs on http://localhost:3000)
```

---

## 🔑 Default Administrator Credentials
- **Email:** `admin@admin.com`
- **Password:** `admin123`
*(A convenient **"Auto-Fill Demo Credentials"** button is also available right on the login screen for instant evaluation).*

---

## 📡 RESTful API Endpoints Summary

### Authentication & Profile
- `POST /api/login` — Authenticate and receive JWT token
- `POST /api/logout` — Invalidate session
- `GET /api/current` — Current authenticated admin
- `PATCH /api/profile` — Update admin name and contact
- `PATCH /api/password` — Update admin password

### Dashboard & Metrics
- `GET /api/dashboard/summary` — Full consolidated metrics (KPIs, status distributions, customer stats, recent records, chart history)
- `GET /api/:entity/summary` — Entity-level summary (invoices, quotes, payments, clients)

### Core Modules
- `GET/POST /api/client/list`, `/create`, `/read/:id`, `/update/:id`, `/delete/:id`
- `GET/POST /api/invoice/list`, `/create`, `/read/:id`, `/update/:id`, `/delete/:id`, `/mail`
- `GET/POST /api/quote/list`, `/create`, `/read/:id`, `/update/:id`, `/delete/:id`
- `GET /api/quote/convert/:id` — **1-Click Convert Quote to Invoice**
- `GET/POST /api/payment/list`, `/create`, `/delete/:id`
- `GET/POST /api/product/list`, `/create`, `/update/:id`, `/delete/:id`
- `GET/POST /api/expense/list`, `/create`, `/delete/:id`
- `GET/POST /api/tax/list`, `/create`, `/delete/:id`
- `GET/POST /api/payment-mode/list`, `/create`, `/delete/:id`
- `GET/PATCH /api/setting/listAll`, `/updateManySetting`

