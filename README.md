# NCCAA Nepal Cadet Management System

A production-grade Cadet/Alumni management platform for NCCAA Nepal. See
`NCCAA_Cadet_Management_System_Plan_and_Implementation.md` for the full
architecture and implementation baseline this codebase follows.

Stack: React (Vite) + Node.js/Express + MySQL 8, Tailwind CSS + Material UI.

## Repository Layout

```
client/     React frontend
server/     Node.js/Express API
database/   SQL migrations and seed data (source of truth for schema)
docs/       Architecture, API, database, and security documentation
scripts/    One-off operational scripts
```

## Prerequisites

- Node.js 20+
- MySQL 8.x running locally

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```
2. Configure the database:
   ```
   cp server/.env.example server/.env
   ```
   Edit `server/.env` with your local MySQL credentials, then create the
   database:
   ```
   mysql -u root -p -e "CREATE DATABASE nccaa_cadet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   ```
3. Run migrations and seed master data:
   ```
   npm run migrate
   npm run seed
   ```
4. Start the API and frontend (two terminals):
   ```
   npm run dev:server
   npm run dev:client
   ```
5. API health check: `http://localhost:5000/api/v1/health`
   Frontend: `http://localhost:5173`

## Status

Phase 0/1/2 foundation: database schema, migrations, seed data, and the
backend module skeleton (geography, members). See task list in project
history for current phase.

Administrative geography seed data note: `local_governments` and `wards`
are seeded via a CSV-driven loader (`database/seeds/data/*.csv`) rather
than hand-authored SQL, because the full official dataset (753 local
governments, ~6,743 wards) must be sourced from the live MoFAGA portal to
be trustworthy as master data. Provinces (7), districts (77), and local
government types (4) are seeded directly as they are stable, well-known
values — reconfirm against MoFAGA before relying on them in production.
