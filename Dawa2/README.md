Donation Inventory Management System (DIMS)
===========================================

Purpose
-------
Digitizes medicine donation lifecycle end-to-end: intake, pickup, verification, AI-based matching, dispatch, delivery, and audit.

Structure
---------
- `docs/` — architecture, RBAC, notifications
- `api/` — OpenAPI spec for Core API
- `database/` — PostgreSQL schema
- `ai/` — AI service interfaces
- `apps/frontend/` — Next.js app (landing + role dashboards with mock data)

Quick Start (Planning)
----------------------
1) Review `docs/DIMS-architecture.md`
2) Provision PostgreSQL and run `database/schema_postgres.sql`
3) Implement Core API from `api/openapi.yaml` (Django/DRF or Express)
4) Implement AI service (FastAPI) per `ai/interfaces.md`
5) Integrate S3 for uploads, Twilio/SES for notifications

Run Frontend (Mocked)
---------------------
```
cd apps/frontend
npm install
npm run dev
```
Open http://localhost:3000 and navigate to Donor/Recipient/Volunteer/Admin.

Auth & API Configuration
------------------------
Create `apps/frontend/.env.local`:
```
NEXT_PUBLIC_API_BASE=http://localhost:8080
# Set to 1 to allow mock login if backend is not running
NEXT_PUBLIC_ALLOW_AUTH_FALLBACK=1
```
Then restart the dev server.

Login
-----
- Go to `/login`. With fallback enabled, any email/password will create a mock session.
- When backend `/auth/login` is available, disable fallback (set `NEXT_PUBLIC_ALLOW_AUTH_FALLBACK=0`) to use real JWTs.

Run Backend (Express)
---------------------
```
cd apps/api
npm install
npm run dev
```
Optional: create `apps/api/.env`:
```
PORT=8080
JWT_SECRET=dev-secret
CORS_ORIGIN=http://localhost:3000
```
The API exposes `/health` and `/auth/login`. Point the frontend to it by setting `NEXT_PUBLIC_API_BASE`.

Non-Functional Targets
----------------------
- 10k+ concurrent OCR/matching jobs via queueing
- Full auditability; localized EN/AR UI


