# IndoFriendly Development Roadmap (PWS + UCP 2 + PAM SRS + AI Translator Chat)

> **Baseline:** Aligned with **Web Service Development (PWS) Final Project Guidelines (Slides 1–18)**, **UCP 2 OBE Assessment Rubric (CPL05 — CPMK 3/4/5)**, **PAM SRS v0.2 (`INDOFRIENDLY-SRS-v0.2`)**, and the **AI Translator Chat** feature.  
> **Stack:** Node.js (v22) · Express.js · PostgreSQL (Supabase / Local) · Sequelize ORM · JWT + bcryptjs + RBAC · OpenRouter.ai / Gemini API · Multer + Supabase Storage · Swagger / OpenAPI (`/api-docs`) · Jest + Supertest · **Vercel Edge Gateway + Serverless** (+ VPS/Tailscale/Nginx/PM2 configs).

---

## 1. Rubric & Compliance Mapping (Level 4 — 100% + Bonus Marks)

| CPMK | Weight | Criterion | Weight | Status & Evidence |
| --- | --- | --- | --- | --- |
| **CPMK 3** | **40%** | API functionality & endpoint accuracy | 15% | **Done** — 7 full CRUDS modules + Health + Auth (`/api/v1/*`) with uniform `{ success, message, data, errors }` envelope |
| **CPMK 3** | | PostgreSQL / ORM integration & data consistency | 10% | **Done** — **11 PostgreSQL tables**, 9 Sequelize migrations, 4 idempotent seeders, **1:N & M:N** (`place_tags`), strict FK rules (`RESTRICT`, `CASCADE`, `SET NULL`) |
| **CPMK 3** | | Layered architecture & code quality | 10% | **Done** — `routes/` → `middlewares/` → `controllers/` → `services/` → `repositories/` → `models/` (Sequelize) |
| **CPMK 3** | | Validation, error handling & API docs | 5% | **Done** — Payload validators (`422`), global `errorHandler`, **Swagger UI (`/api-docs`)** with CDN assets for Vercel, **Postman Collection + Environment** (`docs/postman/`), `README.md` |
| **CPMK 4** | **30%** | Authentication & password security | 10% | **Done** — Register/login, `bcryptjs`, HS256 JWT (15 min), protected endpoints (`401`), `helmet`, `cors` |
| **CPMK 4** | | Authorization, RBAC & token lifecycle | 10% | **Done** — `ADMIN`/`STUDENT` RBAC (`403`), owner scoping (`404`), transactional 7-day refresh rotation & revocation |
| **CPMK 4** | | Gateway, Authorization validation, rate limiting & proxy | 10% | **Done** — **Vercel Edge Middleware** (`middleware.js`, tested), `express-rate-limit` (`apiLimiter`/`authLimiter`), Nginx reverse proxy config (`deploy/`) |
| **CPMK 5** | **30%** | Unit & integration testing | 10% | **Done** — **Jest + Supertest**: **9/9 suites, 63/63 tests passed** (`npm run test:coverage`: 59.84% overall statements; live DB/repositories mocked offline) |
| **CPMK 5** | | Private network & server configuration | 8% | **Config ready** — `deploy/ecosystem.config.js` (PM2), `deploy/nginx.indofriendly.conf` (Nginx/Tailscale), `docs/DEPLOYMENT.md` |
| **CPMK 5** | | End-to-end deployment | 8% | **Vercel-ready** — `vercel.json`, `api/index.js`, `middleware.js`, bundled `pg`, serverless Swagger CDN, Supabase Storage adapter (live `vercel --prod` awaits user account/env vars) |
| **CPMK 5** | | Individual demo, troubleshooting & code review | 4% | **Ready** — **42 incremental Git commits**, 44 diagrams, `docs/DEPLOYMENT.md` demo checklist |

---

## 2. Diagram Index (44 Diagrams)

| Artifact | Path | Coverage |
| --- | --- | --- |
| Entity Relationship Diagram (Mermaid) | [docs/erd.md](docs/erd.md) | 11 PostgreSQL tables, 1:N & M:N, FK rules, indexes, seeders |
| Use Case Diagram | [docs/use-case-diagram.puml](docs/use-case-diagram.puml) | `UC-01`–`UC-12` |
| System Architecture Diagram | [docs/system-architecture.puml](docs/system-architecture.puml) | Clients → Vercel/VPS Gateway → Layered Express → Sequelize/PG/Storage/AI |
| Class Diagram | [docs/class-diagram.puml](docs/class-diagram.puml) | 11 Domain Models + 7 Enums |
| Sequence Diagrams (20) | [docs/sequence/](docs/sequence/) | `b5-1` to `b5-20` |
| Activity Diagrams (20) | [docs/activity/](docs/activity/) | `b6-1` to `b6-20` |
| Postman Collection & Env | [docs/postman/](docs/postman/) | All endpoints + auto token scripts |
| Deployment Guide | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel + Supabase & VPS + Tailscale + PM2 + Nginx |

---

## 3. Milestones

### Milestone 0: Foundation, Requirements Alignment & Documentation — **DONE**
- [x] Baseline PAM SRS v0.2, PWS Slides (1–18), and UCP 2 OBE Rubric (CPMK 3–5)
- [x] Convert backend architecture from PHP/MySQL to Node.js / Express.js / PostgreSQL / Sequelize ORM
- [x] Generate & update all **44 diagrams** (`docs/erd.md`, 3 top-level `.puml`, 20 sequence, 20 activity)
- [x] Initialize Git repository with `.gitignore` protecting `.env` and secrets

### Milestone 1: PostgreSQL Schema (11 Tables), Sequelize ORM & Core Layered Express Infrastructure — **DONE**
- [x] `package.json`, `.env.example`, `.sequelizerc`, all dependencies installed (`express`, `sequelize`, `pg`, `helmet`, `cors`, `express-rate-limit`, `bcryptjs`, `jsonwebtoken`, `swagger-jsdoc`, `swagger-ui-express`, `multer`, `jest`, `supertest`, `sequelize-cli`, `nodemon`)
- [x] Vercel-hardened Sequelize config (`dialectModule: pg`, serverless pool, SSL support)
- [x] **11 Sequelize models** with 1:N & M:N (`place_tags`) associations
- [x] **9 versioned PostgreSQL migrations** + **4 idempotent seeders** (5 categories, 10 tags, 1 bcrypt `ADMIN`, 20 Yogyakarta places + M:N links)
- [x] Core utils/middlewares, Swagger `/api-docs` (Vercel CDN assets + POSIX glob fix), layered Health slice, `api/index.js`, `vercel.json`, `middleware.js`
- [x] Verified via Jest + Supertest (`tests/milestone1/milestone1.test.js`)
- [x] Run live `npm run db:migrate && npm run db:seed` against Supabase PostgreSQL (verified idempotent: `Category=5, Tag=10, User=1, Place=20, PlaceTag=63`, `database: "connected"`)

### Milestone 2: Authentication, Session Management & RBAC API (`UC-01`–`UC-03`) — **DONE**
- [x] `validate.js` & `auth.validator.js` (rejects `role` injection with `422`)
- [x] `UserRepository`, `AuthTokenRepository` (transactional rotation + SHA-256 hashing)
- [x] `AuthService`, `AuthController`, `MeController`, `/api/v1/auth/*` + `/api/v1/me` with `authLimiter` & JWT guard
- [x] Swagger schemas & endpoint annotations + Jest unit & Supertest integration tests

### Milestone 3: Local Guide, Taxonomy (M:N) & Bookmarks CRUDS (`UC-06`, `UC-07`, `UC-10`, `UC-11`) — **DONE**
- [x] **Categories CRUDS** (`/api/v1/categories` with calculated `place_count`, `RESTRICT` delete → `409`)
- [x] **Tags CRUDS** (`/api/v1/tags` with auto-slugify, M:N cascade)
- [x] **Places CRUDS** (`/api/v1/places` with `q`, `category_id`, `price_level`, `tag` slug, pagination, optional `tagIds` sync)
- [x] **Bookmarks CRUDS** (`/api/v1/bookmarks` — `STUDENT` only, `UNIQUE user_id, place_id` → `409`)
- [x] Swagger schemas/docs + Jest unit & Supertest integration tests

### Milestone 4: AI Assistant & Multi-Turn Translator AI Chat CRUDS (`UC-04`, `UC-05`, `UC-09`) — **DONE**
- [x] Unified `aiProvider.service.js` supporting **OpenRouter.ai** & **Gemini API** (built-in `fetch`, 30s `AbortController` timeout, `502`/`504`, zero PII sent)
- [x] **AI Explanations CRUDS** (`/api/v1/ai/ask`, `/api/v1/ai/history`, `/api/v1/ai/history/:id`)
- [x] **AI Translator Chat CRUDS** (`/api/v1/chat/sessions`, `/api/v1/chat/sessions/:id`, `/api/v1/chat/sessions/:id/messages` with `CASUAL_TRANSLATE`, `FORMAL_TRANSLATE`, `CULTURE_BUDDY` & history context)
- [x] Swagger schemas/docs + Jest unit & Supertest integration tests

### Milestone 5: File Upload & Media Management CRUDS (`UC-12`, Slide 10) — **DONE**
- [x] `multer` memoryStorage middleware (`image/jpeg`, `image/png`, `image/webp`, max 5 MB, `413`/`422`)
- [x] Vercel-safe `storage.service.js` (Supabase Storage REST when configured; `/tmp` fallback on Vercel; local `uploads/` in dev)
- [x] **Media CRUDS** (`/api/v1/media`) + Swagger `multipart/form-data` docs + Jest/Supertest tests

### Milestone 6: API Security Hardening, Gateway Verification & Postman Collection — **DONE**
- [x] Complete Postman collection & environment (`docs/postman/`) with auto-saving token scripts
- [x] Edge Gateway (`middleware.js`) & Helmet/CORS/rate-limit Jest compliance tests (`tests/milestone6/security.test.js`)

### Milestone 7: Android Client Integration (Jetpack Compose) — **EXTERNAL CLIENT REPO**
- [ ] Kotlin, Jetpack Compose (Material 3), MVVM (`StateFlow`), Navigation Compose, Retrofit/OkHttp + `Authenticator` silent refresh, DataStore (no Room)
- [ ] Screens consuming all verified backend endpoints (Auth, Guide + tags + Bookmarks, AI Assistant + `.txt` export, **Translator AI Chat**)

### Milestone 8: Cloud (Vercel + Supabase) & VPS (Tailscale + PM2 + Nginx) Deployment — **ARTIFACTS READY**
- [x] Vercel serverless config (`vercel.json`, `api/index.js`, `middleware.js`, bundled `pg`, Swagger CDN)
- [x] VPS bonus configs (`deploy/ecosystem.config.js`, `deploy/nginx.indofriendly.conf`) & [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- [ ] Deploy live to Vercel with Supabase `DATABASE_URL` + Storage bucket + AI API key (requires user accounts/secrets)

### Milestone 9: Final Verification, Coverage, Demo Prep & Submission — **DONE (BACKEND)**
- [x] **9/9 Jest + Supertest suites passing (63/63 tests)**; coverage recorded (`59.84%` overall statements)
- [x] **42 incremental Git commits** (exceeds PWS ≥ 25 & PAM ≥ 30 targets)
- [x] `README.md` updated with full API catalog, Vercel deploy guide, and progress log
- [ ] Export final submission links (GitHub repo named `Last4StudentID_IndoFriendly_PWS`, live Vercel URL, ERD & Use Case G-Docs links)
