# AetherCampus

**The Operating System for Modern Academic Institutions.**

AetherCampus is a full-stack academic institution management platform and REST API infrastructure built with **Node.js**, **Express.js**, **MySQL**, **JWT + bcrypt**, **Swagger OpenAPI 3.0**, and **React + TypeScript**.

---

## Core Capabilities

- **Student Lifecycle Ledger**: Full CRUD with live search, multi-facet filtering (`department`, `status`, `year`), allowlisted column sorting, pagination, soft delete (`deleted_at`), restoration, and spreadsheet-safe CSV/JSON exports.
- **JWT Authentication & RBAC**: Bcrypt password hashing (12 rounds), signed JWT tokens with unique `jti` identifiers, server-side token revocation on logout (`revoked_tokens`), and role-based permissions (`admin`, `registrar`, `faculty`).
- **Academic Intelligence & Early Warnings**: Real-time GPA averages, attendance monitoring, cohort Year 1–4 progression trends, department composite scores, and automated attendance warnings below `75%`.
- **Achievement System & Audit Trail**: Verifiable merit badges (`Top Performer`, `Perfect Attendance`, `Fast Learner`, `Innovation Champion`, `Placement Ready`, `Coding Expert`) plus an immutable activity trail logging every creation, update, deletion, restoration, badge award, and auth event.
- **Developer Infrastructure**: Interactive Swagger UI (`/api-docs`), OpenAPI JSON (`/api-docs.json`), downloadable Postman v2.1 collection (`/api/postman-collection`), Morgan HTTP logging, and tiered `express-rate-limit` middleware.

---

## Tech Stack

- **Backend**: Node.js, Express.js, TypeScript (`tsx`)
- **Database**: MySQL 8.0 (`mysql2/promise` connection pool + parameterized `?` queries, with an automatic in-process relational fallback for preview environments)
- **Security**: `jsonwebtoken`, `bcryptjs`, `express-validator`, `express-rate-limit`, origin-aware `cors`
- **API Docs & Testing**: `swagger-ui-express`, Postman v2.1 Collection (`/postman/NewPart_API.postman_collection.json`)
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Framer Motion (`motion/react`), Lucide Icons

---

## Project Structure

```text
├── server.ts                          # Express entry point, Swagger UI, Vite middleware
├── server/
│   ├── config/database.ts             # MySQL2 pool + relational store & parameterized queries
│   ├── controllers/
│   │   ├── authController.ts          # Register, login, token revocation logout, profile
│   │   ├── studentController.ts       # Student CRUD, search, soft delete, restore, CSV export
│   │   ├── analyticsController.ts     # Dashboard KPIs, rankings, institutional insights
│   │   └── erpController.ts           # Departments, achievement badges, audit logs, seeding
│   ├── middleware/
│   │   ├── auth.ts                    # JWT verification, revocation check, RBAC guard
│   │   ├── rateLimiter.ts             # 300 req/15m API & 40 req/15m Auth limiters
│   │   └── errorHandler.ts            # Validation formatter & centralized AppError handler
│   ├── routes/                        # Express routers for auth, students, analytics, ERP
│   └── swagger/openApiSpec.ts         # OpenAPI 3.0.3 specification
├── sql/
│   ├── schema.sql                     # Production MySQL 8.0 DDL (6 relational tables)
│   └── seed.sql                       # Initial university ERP dataset
├── postman/
│   └── NewPart_API.postman_collection.json
└── src/
    ├── App.tsx                        # Main AetherCampus institutional workspace
    ├── index.css                      # Cambridge Modern palette & typography tokens
    └── components/                    # Modular product sections & live interactive consoles
```

---

## Database Schema (MySQL 8.0)

Run the schema and seed scripts against your MySQL 8.0 instance:

```bash
mysql -u root -p < sql/schema.sql
mysql -u root -p newpart_erp < sql/seed.sql
```

Tables provisioned:
1. `users` — Operator accounts (`admin`, `faculty`, `registrar`) with bcrypt password hashes
2. `departments` — Academic faculties, HODs, and campus buildings
3. `students` — Student records with GPA, attendance, standing, and `deleted_at` soft-delete column
4. `achievements` — Student merit badges linked via foreign key to `students.student_id`
5. `activities` — Timestamped audit trail of institutional operations
6. `revoked_tokens` — Revoked JWT `jti` blocklist for secure sign-out

---

## Environment Variables

Copy `.env.example` to `.env` and configure your MySQL connection:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=newpart_erp
CORS_ORIGIN=http://localhost:3000
```

> Note: When `DB_HOST` is omitted, the server automatically starts with a MySQL-compatible in-process relational store seeded with institutional data so every API endpoint and UI console works immediately. For JWT signing, set `JWT_SECRET` in production; if unset in development, the server generates an ephemeral 256-bit key in memory.

---

## Quick Start

```bash
# Install dependencies
npm install

# Run full-stack Express + Vite server on port 3000
npm run dev

# Type-check and build production bundle
npm run lint
npm run build
npm start
```

---

## Key API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API diagnostics, query latency & DB engine status |
| `POST` | `/api/auth/register` | Public | Register operator & issue JWT (first user claims `admin`) |
| `POST` | `/api/auth/login` | Public | Authenticate with email/password & issue JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | Revoke active JWT `jti` |
| `GET` | `/api/students` | Public | Search, filter, sort & paginate student records |
| `GET` | `/api/students/:id` | Public | Student detail with achievements & audit history |
| `POST` | `/api/students` | Admin / Registrar | Enroll student & record `CREATION` audit event |
| `PUT` | `/api/students/:id` | Admin / Registrar / Faculty | Update student metrics & log `UPDATE` event |
| `DELETE` | `/api/students/:id` | Admin | Soft-delete student (`?hard=true` to purge) |
| `POST` | `/api/students/:id/restore` | Admin | Restore soft-deleted student |
| `GET` | `/api/students/export` | Authenticated | Formula-safe CSV or JSON export |
| `GET` | `/api/analytics/dashboard` | Public | Aggregate student counts, GPA & attendance averages |
| `GET` | `/api/rankings` | Public | Top performers & attendance leaders |
| `GET` | `/api/insights` | Public | `<75%` attendance warnings, department index & cohort trends |
| `GET` / `POST` | `/api/achievements` | Public / Admin & Faculty | List or award student achievement badges |
| `GET` | `/api/activities` | Public | Paginated institutional audit trail |
| `GET` | `/api-docs` | Public | Interactive Swagger UI documentation |
| `GET` | `/api/postman-collection` | Public | Download Postman v2.1 collection JSON |
