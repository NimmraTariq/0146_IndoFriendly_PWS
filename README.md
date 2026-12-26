# IndoFriendly Backend API

A structured, secure, tested, and deployment-ready **Node.js + Express.js + PostgreSQL + Sequelize ORM** RESTful API for **IndoFriendly** — a language, culture, **AI Translator Chat**, and local guide companion for international students in Indonesia.

Aligned with:
- **Web Service Development (PWS)** Final Project Guidelines (Slides 1–18)
- **UCP 2 OBE Rubric** (CPL05 — CPMK 3: 40%, CPMK 4: 30%, CPMK 5: 30%)
- **PAM SRS v0.2** (`INDOFRIENDLY-SRS-v0.2`)

---

## Tech Stack

- **Runtime & Framework:** Node.js (≥ 18, tested on v22), Express.js
- **Database & ORM:** PostgreSQL (Supabase / Local), Sequelize ORM (`sequelize-cli` migrations & seeders)
- **Security & Gateway:** `bcryptjs`, `jsonwebtoken` (HS256 + rotating SHA-256 refresh tokens), RBAC (`ADMIN` / `STUDENT`), `helmet`, `cors`, `express-rate-limit`, **Vercel Edge Middleware** (`middleware.js`)
- **AI Providers (Server-side only):** OpenRouter.ai & Google Gemini API (configurable via `AI_PROVIDER`)
- **Documentation:** Swagger / OpenAPI 3.0.3 (`/api-docs`, `/api-docs.json`)
- **Testing:** Jest + Supertest (`npm test`, `npm run test:coverage`)
- **Planned Deployment:** Vercel + Supabase (cloud) and VPS + Tailscale + PM2 + Nginx (private network)

---

## Architecture (Layered)

```
Client (Android / Web / Postman / Swagger UI)
  → Gateway (Vercel Edge Middleware / Nginx + Tailscale)
  → Routes (src/routes/)
  → Middlewares (helmet, cors, rateLimiter, auth, rbac, errorHandler)
  → Controllers (src/controllers/)
  → Services (src/services/)
  → Repositories (src/repositories/)
  → Sequelize Models (src/models/) — 11 tables (1:N & M:N)
  → PostgreSQL (Supabase / Local)
```

---

## Diagrams & Documentation

- **Roadmap:** [roadmap.md](roadmap.md)
- **ERD (Mermaid — 11 tables):** [docs/erd.md](docs/erd.md)
- **Use Case Diagram (`UC-01`–`UC-12`):** [docs/use-case-diagram.puml](docs/use-case-diagram.puml)
- **System Architecture Diagram:** [docs/system-architecture.puml](docs/system-architecture.puml)
- **Class Diagram (11 models, 7 enums):** [docs/class-diagram.puml](docs/class-diagram.puml)
- **Sequence Diagrams (20):** [docs/sequence/](docs/sequence/)
- **Activity Diagrams (20):** [docs/activity/](docs/activity/)

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (NEVER commit .env)
cp .env.example .env
# Edit .env with your PostgreSQL/Supabase DATABASE_URL (or DB_HOST/DB_USER/DB_PASS) and JWT_SECRET

# 3. Run versioned migrations (11 tables)
npm run db:migrate

# 4. Run idempotent seeders (5 categories, 10 tags, 1 admin, 20 Yogyakarta places + M:N links)
npm run db:seed

# 5. Start development server
npm run dev
```

- **Health Check:** `GET http://localhost:3000/api/v1/health`
- **Swagger UI:** `http://localhost:3000/api-docs`
- **OpenAPI JSON:** `http://localhost:3000/api-docs.json`

### Running Tests

```bash
npm test
npm run test:coverage
npm run lint:syntax
```

---

## Feature & Milestone Status

| Milestone | Scope | Status |
| --- | --- | --- |
| **M0** | Requirements alignment, stack conversion, 44 diagrams, README | Complete |
| **M1** | 11 Sequelize models, 9 migrations, 4 seeders, layered Express core, JWT/RBAC/rate-limit middlewares, Swagger baseline, Vercel gateway baseline, Jest/Supertest suite | Complete (live PG migration pending DB credentials) |
| **M2** | Auth & RBAC API (`register`, `login`, `refresh`, `logout`, `/me`) | Complete (32/32 tests passing; live PG pending DB credentials) |
| **M3** | Local Guide, Categories, Tags (M:N) & Bookmarks CRUDS | Pending |
| **M4** | AI Assistant (`ai_explanations`) & Multi-Turn **AI Translator Chat** (`chat_sessions`/`chat_messages`) | Pending |
| **M5** | Multer File Upload & Media CRUDS (`media_files`) | Pending |
| **M6** | Security hardening, Gateway checks & Postman Collection | Pending |
| **M7** | Android Jetpack Compose client integration | Pending |
| **M8** | Cloud (Vercel + Supabase) & VPS (Tailscale + PM2 + Nginx) deployment | Pending |
| **M9** | Final coverage, demo prep & submission | Pending |

## Weekly Progress Log

| Date | Update |
| --- | --- |
| 2026-12-26 | Initialized repo, baselined PAM SRS v0.2, generated roadmap and initial 34 diagrams. |
| 2026-12-27 | Converted backend to Node.js + Express + PostgreSQL + Sequelize to meet PWS Slides & UCP 2 OBE Rubric. Added AI Translator Chat, M:N tags, bookmarks, and Multer media models (11 tables total). Updated all 44 diagrams, Swagger baseline, Vercel gateway baseline, and Milestone 1 Jest/Supertest suite. |
| 2026-12-27 | Completed Milestone 2 (Auth & RBAC API): validation middleware, auth validators, `UserRepository`, `AuthTokenRepository` (transactional rotation), `AuthService`, `AuthController`, `MeController`, `/api/v1/auth/*` + `/api/v1/me` routes with `authLimiter` & JWT guard, Swagger schemas/docs, and unit + integration tests (32/32 passing). |
