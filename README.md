# IndoFriendly Backend API

A structured, secure, tested, and **Vercel-ready** **Node.js + Express.js + PostgreSQL + Sequelize ORM** RESTful API for **IndoFriendly** — a language, culture, **AI Translator Chat**, and local guide companion for international students in Indonesia.

Aligned with:
- **Web Service Development (PWS)** Final Project Guidelines (Slides 1–18)
- **UCP 2 OBE Rubric** (CPL05 — CPMK 3: 40%, CPMK 4: 30%, CPMK 5: 30%)
- **PAM SRS v0.2** (`INDOFRIENDLY-SRS-v0.2`)

---

## Tech Stack

- **Runtime & Framework:** Node.js (≥ 18, tested on v22), Express.js
- **Database & ORM:** PostgreSQL (Supabase / Local), Sequelize ORM (`pg` explicitly bundled for Vercel), 9 migrations & 4 idempotent seeders, **11 tables (1:N & M:N)**
- **Security & Gateway:** `bcryptjs`, `jsonwebtoken` (HS256 + rotating SHA-256 refresh tokens), RBAC (`ADMIN`/`STUDENT`), `helmet`, `cors`, `express-rate-limit`, **Vercel Edge Middleware** (`middleware.js`)
- **AI Providers (Server-side only):** OpenRouter.ai & Google Gemini API (configurable via `AI_PROVIDER`, zero PII sent)
- **File Upload:** `multer` (`memoryStorage`) + **Supabase Storage** (Vercel-safe) / local `uploads/` fallback
- **API Docs:** Interactive Swagger UI (`/api-docs`, CDN assets for Vercel) + `/api-docs.json` + Postman collection (`docs/postman/`)
- **Testing:** Jest + Supertest (**9/9 suites, 63/63 tests passing**)

---

## API Catalog (`/api/v1`)

| Module | Endpoints | Access |
| --- | --- | --- |
| **System** | `GET /health` | Public |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` | Public (`authLimiter`) |
| **Profile** | `GET /me` | Authenticated |
| **Categories** *(CRUDS #1)* | `GET /categories`, `GET /categories/:id` / `POST`, `PATCH`, `DELETE` | Any auth / `ADMIN` |
| **Tags (M:N)** *(CRUDS #2)* | `GET /tags`, `GET /tags/:id` / `POST`, `PATCH`, `DELETE` | Any auth / `ADMIN` |
| **Places** *(CRUDS #3)* | `GET /places` (`q`, `category_id`, `price_level`, `tag`, `page`, `limit`), `GET /places/:id` / `POST`, `PATCH`, `DELETE` | Any auth / `ADMIN` |
| **Bookmarks** *(CRUDS #4)* | `GET /bookmarks`, `GET /bookmarks/:id`, `POST`, `PATCH`, `DELETE` | `STUDENT` |
| **AI Assistant** *(CRUDS #5)* | `POST /ai/ask`, `GET /ai/history`, `GET /ai/history/:id`, `PATCH`, `DELETE` | `STUDENT` |
| **AI Translator Chat** *(CRUDS #6)* | `GET/POST /chat/sessions`, `GET/PATCH/DELETE /chat/sessions/:id`, `POST /chat/sessions/:id/messages` | `STUDENT` |
| **Media Upload** *(CRUDS #7)* | `GET /media`, `GET /media/:id` / `POST` (`multipart/form-data`), `PATCH`, `DELETE` | Any auth / `ADMIN` |

---

## Quick Start (Local)

```bash
npm install
cp .env.example .env       # Fill DATABASE_URL (or DB_HOST/USER/PASS) and JWT_SECRET
npm run db:migrate         # Creates all 11 PostgreSQL tables
npm run db:seed            # Seeds 5 categories, 10 tags, 1 admin, 20 places + M:N links
npm run dev                # http://localhost:3000 (Swagger at /api-docs)
```

## Deploy to Vercel + Supabase

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for complete step-by-step instructions covering:
1. **Vercel + Supabase PostgreSQL & Storage** (primary cloud deployment)
2. **VPS + Tailscale + PM2 + Nginx** (`deploy/` configs — UCP 2 CPMK 5 bonus)

---

## Documentation & Diagrams

- **Roadmap:** [roadmap.md](roadmap.md)
- **ERD (Mermaid — 11 tables):** [docs/erd.md](docs/erd.md)
- **Use Case (`UC-01`–`UC-12`), Architecture & Class:** [docs/use-case-diagram.puml](docs/use-case-diagram.puml) · [docs/system-architecture.puml](docs/system-architecture.puml) · [docs/class-diagram.puml](docs/class-diagram.puml)
- **Sequence Diagrams (20):** [docs/sequence/](docs/sequence/)
- **Activity Diagrams (20):** [docs/activity/](docs/activity/)
- **Postman Collection & Env:** [docs/postman/](docs/postman/)

---

## Testing

```bash
npm test
npm run test:coverage
```

Latest run: **Test Suites: 9 passed, 9 total · Tests: 63 passed, 63 total**

---

## Milestone Status

| Milestone | Scope | Status |
| --- | --- | --- |
| **M0** | Requirements alignment, stack conversion, 44 diagrams | Done |
| **M1** | 11 Sequelize models, 9 migrations, 4 seeders, layered Express core, Vercel & Swagger baseline | Done *(live PG migrate pending `.env`)* |
| **M2** | Auth & RBAC API (`register`, `login`, `refresh`, `logout`, `/me`) | Done |
| **M3** | Categories, Tags (M:N), Places & Bookmarks CRUDS | Done |
| **M4** | AI Assistant & Multi-Turn **AI Translator Chat** (OpenRouter/Gemini) | Done |
| **M5** | Multer File Upload & Media CRUDS (Supabase Storage / local fallback) | Done |
| **M6** | Postman collection, Edge Gateway & security tests | Done |
| **M7** | Android Jetpack Compose client integration | External client repo |
| **M8** | Vercel + Supabase & VPS/Tailscale/PM2/Nginx deployment configs | Artifacts ready *(live deploy pending user accounts)* |
| **M9** | Final verification, 42 commits, docs synced | Done (backend) |

## Weekly Progress Log

| Date | Update |
| --- | --- |
| 2026-12-26 | Initialized repo, baselined PAM SRS v0.2, generated roadmap and initial 34 diagrams. |
| 2026-12-27 | Converted to Node.js + Express + PostgreSQL + Sequelize (11 tables, M:N, 44 diagrams). Completed **Milestones 1, 2, 3, 4, 5, 6, 8 (configs), and 9** with **Vercel-first** architecture, AI Translator Chat, Multer + Supabase Storage, Swagger CDN, Postman collection, VPS/Tailscale/PM2/Nginx configs, and **63/63 Jest + Supertest tests passing**. |
