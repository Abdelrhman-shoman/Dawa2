## Donation Inventory Management System (DIMS) — Architecture

### Overview
DIMS digitizes the lifecycle of medicine donations: donor intake → pickup → inventory verification → AI-based prescription matching → dispatch → delivery confirmation. It provides distinct portals for donors, recipients, volunteers, employees, and admins with full auditability and notifications.

### High-Level Components
- **Frontend (Next.js/React)**: Role-based dashboards (Donor, Recipient, Volunteer, Employee, Admin), i18n (EN/AR), responsive UI.
- **API Gateway (REST over HTTPS)**: Single entrypoint routing to services; JWT/OAuth2 authentication; rate limiting.
- **Core Backend (Django or Node/Express)**:
  - Auth & RBAC
  - Donations & Inventory
  - Requests & Matching orchestration
  - Logistics (pickups/deliveries)
  - Notifications & Audit logging
- **AI Service (FastAPI, Python)**:
  - OCR (Tesseract/Google Vision)
  - NLP entity extraction (medicine, dosage, quantity)
  - Matching engine (scored candidate matches, expiry prioritization, dosage equivalence)
  - Verification assist and confidence explanation
  - Writes detailed inference logs to MongoDB
- **Datastores**:
  - PostgreSQL: source of truth for operational data
  - MongoDB: AI inference logs and matching explanations
  - Object Storage (S3): prescription uploads, photo proof
- **Async Processing**:
  - Queue (e.g., SQS/Redis) for OCR jobs, notifications, and long-running tasks
  - Scheduled jobs for expiry checks and reminders
- **Observability**:
  - Centralized logging, metrics, tracing; audit trail for all user/AI actions

### Key Data Flows
1) Donation flow:
Donor creates donation → system assigns pickup (based on pickup type/zone) → volunteer collects → inventory verification (condition/expiry) → items stored and indexed → eligible for matching → dispatch → delivery confirmation.

2) Prescription flow:
Recipient uploads prescription → file stored in S3 → OCR job enqueued → AI extracts entities → system proposes matches → pharmacist/employee verifies → dispatch scheduled → delivery → confirmation and feedback.

3) Automatic matching:
AI returns candidate donation items with scores; engine ranks by expiry soonest, dosage equivalence, and stock availability. Human-in-the-loop approves. All steps are audited.

### Security & Compliance
- JWT/OAuth2, role-based authorization
- Encrypted at rest (S3 SSE, RDS encryption), TLS in transit
- Least-privilege service roles; pre-signed S3 URLs for uploads
- PII minimization; access controls for sensitive documents
- Audit logging for all CRUD/approval actions and AI suggestions

### Internationalization
- Frontend UI: EN/AR translation files and RTL support
- Content fields kept language-agnostic in data layer; medicine reference lists can be localized

### Scalability Considerations
- Stateless app servers; horizontal scaling
- Async job queues for OCR/matching/notifications
- Read replicas on PostgreSQL; write-optimized core
- Caching (e.g., Redis) for inventory availability, lookups

### Availability & Reliability
- Idempotent APIs; safe retries in queues
- Background reconciliation jobs (e.g., stuck pickups)
- Alerts for queue backlog, error rates, OCR failures

### Extensibility
- New donation types via typed item schema and reference tables
- Plug-in adapters for OCR providers and SMS/email vendors
- AI model registry/versioning in MongoDB logs

### Minimal Service Boundaries (MVP)
- `core-api` (auth, donations, inventory, requests, logistics, notifications, audit)
- `ai-service` (ocr, nlp, matching)
- `frontend` (Next.js)

### File Storage Strategy
- Raw uploads (prescriptions, proofs) in S3 under role-restricted prefixes
- Pre-signed upload/download URLs; short TTL
- Virus/malware scanning on upload (future)

### Notifications
- Abstraction over Email/SMS/Push with event-driven triggers
- Templates localized EN/AR

### RBAC (summary)
- Admin: all operations
- Donor: manage donations, view statuses
- Recipient: manage requests/prescriptions, view matches
- Volunteer: assigned pickups/deliveries with proof upload
- Inventory Employee: verify stock, approve AI matches
- Distribution Employee: manage dispatch/storage logistics
- Pharmacist: verify OCR and clinical correctness of matches

### Auditability
- Audit log for every state transition, approval/rejection, and AI suggestion consumption (who, what, when, before/after)


