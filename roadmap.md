# IndoFriendly Development Roadmap (PWS + UCP 2 + PAM SRS + AI Translator Chat)

> **Baseline:** Aligned with **Web Service Development (PWS) Final Project Guidelines (Slides 1–18)**, **UCP 2 OBE Assessment Rubric (CPL05 — CPMK 3/4/5)**, **PAM SRS v0.2 (`INDOFRIENDLY-SRS-v0.2`)**, and the new **AI Translator Chat** feature.  
> **Stack:** Node.js (v22) · Express.js · PostgreSQL (Supabase / Local) · Sequelize ORM · JWT + bcryptjs + RBAC · OpenRouter.ai / Gemini API · Multer · Swagger / OpenAPI (`/api-docs`) · Jest + Supertest · Vercel Edge Gateway + VPS/Tailscale/Nginx/PM2.

---

## 1. Rubric & Compliance Mapping (Target: Level 4 — 100% + Bonus Marks)

### UCP 2 OBE Rubric (100 Points → 70% of Final Course Grade)

| CPMK | Weight | Criterion | Weight | How IndoFriendly Achieves Level 4 (100%) + Bonus |
| --- | --- | --- | --- | --- |
| **CPMK 3** | **40%** | API functionality & endpoint accuracy | 15% | 7 full CRUDS features (`categories`, `places`, `tags`, `ai_explanations`, `chat_sessions`, `bookmarks`, `media_files`), consistent REST methods, status codes, and `{ success, message, data, errors }` envelope |
| **CPMK 3** | | PostgreSQL / ORM integration & data consistency | 10% | **11 PostgreSQL tables**, 9 versioned Sequelize migrations, 4 idempotent seeders, **1:N AND M:N** (`place_tags`) relationships, strict FK delete rules (`RESTRICT`, `CASCADE`, `SET NULL`) |
| **CPMK 3** | | Layered architecture & code quality | 10% | Strict separation: `routes/` → `middlewares/` → `controllers/` → `services/` → `repositories/` → `models/` (Sequelize) |
| **CPMK 3** | | Validation, error handling & API docs | 5% | Input validation, global `errorHandler`, interactive **Swagger UI (`/api-docs`)** + `/api-docs.json`, Postman collection, comprehensive `README.md` |
| **CPMK 4** | **30%** | Authentication & password security | 10% | Register/login, `bcryptjs` hashing, HS256 JWT access tokens (15 min), protected endpoints (`401`), `helmet`, `cors` |
| **CPMK 4** | | Authorization, RBAC & token lifecycle | 10% | Strict `ADMIN` vs `STUDENT` RBAC middleware (`403`), owner scoping (`404`), 7-day rotating opaque refresh tokens (SHA-256 hashed) + logout revocation |
| **CPMK 4** | | Gateway, Authorization validation, rate limiting & proxy | 10% | **Vercel Edge Middleware** (`middleware.js`) + `express-rate-limit` (`apiLimiter` & `authLimiter`) + Nginx reverse proxy plan |
| **CPMK 5** | **30%** | Unit & integration testing | 10% | **Jest + Supertest** test suites per milestone with coverage report (`npm run test:coverage`) |
| **CPMK 5** | | Private network & server configuration | 8% | VPS + **Tailscale** private network + **PM2** process manager + **Nginx** reverse proxy + `.env` secrets management |
| **CPMK 5** | | End-to-end deployment | 8% | Dual deployment ready: **Vercel + Supabase** (public URL + online `/api-docs`) AND **VPS + Tailscale + Nginx** |
| **CPMK 5** | | Individual demo, troubleshooting & code review | 4% | Architecture docs, Postman collection, clear git commit history (≥ 25–30 incremental commits), troubleshooting runbook |

### PWS Slides Extra Requirements Checklist (Slides 1–18)

- [x] Node.js + Express.js backend (converted from PHP/MySQL)
- [x] PostgreSQL + Sequelize ORM (models, associations, migrations, seeders)
- [x] **M:N relationship** (`places` ↔ `tags` via `place_tags`, Slide 9)
- [x] **≥ 4 interconnected main entities** (11 tables, exceeding minimum)
- [x] **≥ 5 full CRUDS features** (**7 planned**: Categories, Places, Tags, AI Explanations, **AI Translator Chat**, Bookmarks, Media Files)
- [ ] **File Upload via Multer** (Slide 10 — Milestone 5)
- [x] **Swagger / OpenAPI UI at `/api-docs`** (Slide 16 — baseline mounted in Milestone 1)
- [x] **Vercel deployment config (`vercel.json`, `api/index.js`, `middleware.js`)** (Slide 16 — baseline added in Milestone 1)
- [ ] **Repository naming (`Last4StudentID_ProjectName_PWS`) & ≥ 25 incremental commits** (Slide 17; ≥ 30 per PAM SRS)
- [ ] **Weekly progress updates in `README.md`** (Slide 17)
- [ ] **Submission links:** GitHub repo, Vercel URL, ERD (G-Docs/Mermaid), Use Case diagram (G-Docs/PUML) (Slide 17)

---

## 2. Diagram Index (44 Diagrams)

| Artifact | Path | Coverage |
| --- | --- | --- |
| Entity Relationship Diagram (Mermaid) | [docs/erd.md](docs/erd.md) | All 11 PostgreSQL tables, 1:N & M:N, FK rules, indexes, seeders |
| Use Case Diagram | [docs/use-case-diagram.puml](docs/use-case-diagram.puml) | `UC-01` through `UC-12` (+ Translator AI Chat & PWS CRUDS) |
| System Architecture Diagram | [docs/system-architecture.puml](docs/system-architecture.puml) | Clients → Vercel/VPS Gateway → Layered Express → Sequelize/PG/Storage/AI |
| Class Diagram | [docs/class-diagram.puml](docs/class-diagram.puml) | 11 Domain Models + 7 Enums |
| Sequence Diagrams (20 files) | [docs/sequence/](docs/sequence/) | `b5-1` to `b5-20` (`UC-01` to `UC-12`) |
| Activity Diagrams (20 files) | [docs/activity/](docs/activity/) | `b6-1` to `b6-20` (`UC-01` to `UC-12`) |

### Sequence Diagrams (`docs/sequence/`)

- [b5-1-uc01-register.puml](docs/sequence/b5-1-uc01-register.puml) · [b5-2-uc02-login-request.puml](docs/sequence/b5-2-uc02-login-request.puml) · [b5-3-uc02-silent-token-refresh.puml](docs/sequence/b5-3-uc02-silent-token-refresh.puml) · [b5-4-uc03-logout.puml](docs/sequence/b5-4-uc03-logout.puml) · [b5-5-uc04-ask-ai.puml](docs/sequence/b5-5-uc04-ask-ai.puml)
- [b5-6-uc05-ai-history-view-search.puml](docs/sequence/b5-6-uc05-ai-history-view-search.puml) · [b5-7-uc05-ai-history-edit-note.puml](docs/sequence/b5-7-uc05-ai-history-edit-note.puml) · [b5-8-uc05-ai-history-delete-entry.puml](docs/sequence/b5-8-uc05-ai-history-delete-entry.puml) · [b5-9-uc06-local-guide-list-filter.puml](docs/sequence/b5-9-uc06-local-guide-list-filter.puml) · [b5-10-uc06-local-guide-place-detail.puml](docs/sequence/b5-10-uc06-local-guide-place-detail.puml)
- [b5-11-uc07-manage-places-add.puml](docs/sequence/b5-11-uc07-manage-places-add.puml) · [b5-12-uc07-manage-places-edit.puml](docs/sequence/b5-12-uc07-manage-places-edit.puml) · [b5-13-uc07-manage-places-delete.puml](docs/sequence/b5-13-uc07-manage-places-delete.puml) · [b5-14-uc08-export-ai-history-export.puml](docs/sequence/b5-14-uc08-export-ai-history-export.puml) · [b5-15-uc08-export-ai-history-view-files.puml](docs/sequence/b5-15-uc08-export-ai-history-view-files.puml)
- **NEW:** [b5-16-uc09-translator-chat-send.puml](docs/sequence/b5-16-uc09-translator-chat-send.puml) · [b5-17-uc09-translator-chat-manage.puml](docs/sequence/b5-17-uc09-translator-chat-manage.puml) · [b5-18-uc10-manage-categories-tags.puml](docs/sequence/b5-18-uc10-manage-categories-tags.puml) · [b5-19-uc11-manage-bookmarks.puml](docs/sequence/b5-19-uc11-manage-bookmarks.puml) · [b5-20-uc12-upload-media.puml](docs/sequence/b5-20-uc12-upload-media.puml)

### Activity Diagrams (`docs/activity/`)

- [b6-1-uc01-register.puml](docs/activity/b6-1-uc01-register.puml) · [b6-2-uc02-login-request.puml](docs/activity/b6-2-uc02-login-request.puml) · [b6-3-uc02-session-restore-silent-refresh.puml](docs/activity/b6-3-uc02-session-restore-silent-refresh.puml) · [b6-4-uc03-logout.puml](docs/activity/b6-4-uc03-logout.puml) · [b6-5-uc04-ask-ai.puml](docs/activity/b6-5-uc04-ask-ai.puml)
- [b6-6-uc05-ai-history-view-search.puml](docs/activity/b6-6-uc05-ai-history-view-search.puml) · [b6-7-uc05-ai-history-edit-note.puml](docs/activity/b6-7-uc05-ai-history-edit-note.puml) · [b6-8-uc05-ai-history-delete-entry.puml](docs/activity/b6-8-uc05-ai-history-delete-entry.puml) · [b6-9-uc06-local-guide-list-filter.puml](docs/activity/b6-9-uc06-local-guide-list-filter.puml) · [b6-10-uc06-local-guide-place-detail.puml](docs/activity/b6-10-uc06-local-guide-place-detail.puml)
- [b6-11-uc07-manage-places-add.puml](docs/activity/b6-11-uc07-manage-places-add.puml) · [b6-12-uc07-manage-places-edit.puml](docs/activity/b6-12-uc07-manage-places-edit.puml) · [b6-13-uc07-manage-places-delete.puml](docs/activity/b6-13-uc07-manage-places-delete.puml) · [b6-14-uc08-export-ai-history-export.puml](docs/activity/b6-14-uc08-export-ai-history-export.puml) · [b6-15-uc08-export-ai-history-view-files.puml](docs/activity/b6-15-uc08-export-ai-history-view-files.puml)
- **NEW:** [b6-16-uc09-translator-chat-send.puml](docs/activity/b6-16-uc09-translator-chat-send.puml) · [b6-17-uc09-translator-chat-manage.puml](docs/activity/b6-17-uc09-translator-chat-manage.puml) · [b6-18-uc10-manage-categories-tags.puml](docs/activity/b6-18-uc10-manage-categories-tags.puml) · [b6-19-uc11-manage-bookmarks.puml](docs/activity/b6-19-uc11-manage-bookmarks.puml) · [b6-20-uc12-upload-media.puml](docs/activity/b6-20-uc12-upload-media.puml)

---

## 3. Milestones

### Milestone 0: Foundation, Requirements Alignment & Documentation

- [x] Baseline PAM SRS v0.2, PWS Slides (1–18), and UCP 2 OBE Rubric (CPMK 3–5)
- [x] Convert backend architecture from PHP/MySQL to Node.js / Express.js / PostgreSQL / Sequelize ORM
- [x] Generate & update Mermaid ERD (`docs/erd.md` — 11 tables, 1:N & M:N)
- [x] Generate & update Use Case (`UC-01`–`UC-12`), Architecture, Class, 20 Sequence, and 20 Activity PUML diagrams
- [x] Create `README.md` with project overview, setup instructions, and weekly progress table
- [x] Initialize Git repository with `.gitignore` protecting `.env` and secrets

**Exit Criteria:** Complete documentation & diagrams match the upgraded Node.js + PWS + UCP 2 + AI Translator Chat architecture.

---

### Milestone 1: PostgreSQL Schema (11 Tables), Sequelize ORM & Core Layered Express Infrastructure

**Traceability:** CPMK 3 (DB + Layered Arch + Swagger), CPMK 4 (JWT/RBAC/Rate-limit/Edge Gateway baseline), CPMK 5 (Jest/Supertest baseline)

- [x] Initialize `package.json`, `.env.example`, `.sequelizerc`, and install all dependencies (`express`, `sequelize`, `pg`, `helmet`, `cors`, `express-rate-limit`, `bcryptjs`, `jsonwebtoken`, `swagger-jsdoc`, `swagger-ui-express`, `jest`, `supertest`, `sequelize-cli`, `nodemon`)
- [x] Create Sequelize config (`src/config/env.js`, `src/config/database.js`) supporting `DATABASE_URL` (Supabase/Vercel SSL) and discrete PostgreSQL settings
- [x] Implement **11 Sequelize models** with all **1:N** and **M:N** associations (`src/models/` + `src/database/index.js`):
  - [x] `User`, `AuthToken`, `Category`, `Place`, `Tag`, `PlaceTag`, `AiExplanation`, `ChatSession`, `ChatMessage`, `Bookmark`, `MediaFile`
- [x] Create **9 versioned PostgreSQL migrations** (`src/database/migrations/`) with FK rules (`RESTRICT`, `CASCADE`, `SET NULL`), indexes, and clean `down` ENUM rollbacks
- [x] Create **4 idempotent Sequelize seeders** (`src/database/seeders/`):
  - [x] 5 categories · 10 tags · 1 bcrypt `ADMIN` account · 20 curated Yogyakarta places + `place_tags` M:N links
- [x] Build core utilities (`ApiError.js`, `response.js`, `jwt.js`) and middlewares (`auth.js`, `rbac.js`, `rateLimiter.js`, `notFound.js`, `errorHandler.js`)
- [x] Configure OpenAPI 3.0.3 Swagger UI at `/api-docs` and `/api-docs.json` (`src/config/swagger.js`)
- [x] Implement layered **Health** vertical slice (`health.routes.js` → `health.controller.js` → `health.service.js` → `health.repository.js`)
- [x] Add Vercel serverless & Edge Middleware baseline (`api/index.js`, `vercel.json`, `middleware.js`)
- [x] Verify Milestone 1 via **Jest + Supertest** (`npm test`) — 18/18 passed, and all 44 diagrams passed syntax check (0 errors)
- [ ] Run live PostgreSQL migrations & seeders (`npm run db:migrate && npm run db:seed`) once `DATABASE_URL` / local PostgreSQL is provisioned

**Exit Criteria:** All 11 models, 9 migrations, 4 seeders, middlewares, Swagger UI, Vercel gateway baseline, and Jest/Supertest suite pass; live PG migrate+seed pending user DB credentials.

---

### Milestone 2: Authentication, Session Management & RBAC API (`UC-01`–`UC-03`)

**Traceability:** CPMK 3, CPMK 4 (20%); `FR-001`–`FR-012`

- [x] Request validation middleware (`src/middlewares/validate.js` & `src/validators/auth.validator.js` returning uniform `422` field errors)
- [x] Auth repository, service, controller, routes:
  - [x] `POST /api/v1/auth/register` (force `STUDENT`, reject `role` with `422`, `bcryptjs`, `409` duplicate email, `authLimiter`)
  - [x] `POST /api/v1/auth/login` (`401` uniform error, 15-min HS256 JWT + 7-day opaque refresh token SHA-256 hashed in `auth_tokens`)
  - [x] `POST /api/v1/auth/refresh` (atomic rotation & revocation via Sequelize transaction, `401` on invalid/revoked/expired)
  - [x] `POST /api/v1/auth/logout` (idempotent revocation setting `revoked_at`)
  - [x] `GET /api/v1/me` (protected, returns authenticated profile without `password_hash`)
- [x] Document all Auth & Profile endpoints in Swagger `/api-docs`
- [x] Jest + Supertest unit & integration tests for Auth, JWT expiry/tampering, refresh rotation, and RBAC (32/32 tests passing)

---

### Milestone 3: Local Guide, Taxonomy (M:N) & Bookmarks CRUDS (`UC-06`, `UC-07`, `UC-10`, `UC-11`)

**Traceability:** CPMK 3 (CRUDS #1, #2, #3, #6 + M:N); `FR-024`–`FR-030`

- [ ] **Categories CRUDS** (`/api/v1/categories`): public-auth read/search with calculated `place_count`; `ADMIN`-only create/update/delete (`RESTRICT` → `409`)
- [ ] **Tags CRUDS** (`/api/v1/tags`): read/search; `ADMIN`-only create/update/delete (`CASCADE place_tags`)
- [ ] **Places CRUDS** (`/api/v1/places`): filter by `q`, `category_id`, `price_level`, and `tag` slug (`AND`), pagination, `ADMIN`-only mutations with optional `tagIds` M:N sync
- [ ] **Bookmarks CRUDS** (`/api/v1/bookmarks`): `STUDENT`-only save/list/search/update note/remove (`UNIQUE user_id, place_id` → `409`)
- [ ] Swagger annotations + Jest/Supertest tests (incl. `403` for `STUDENT` on admin routes & `409` FK/unique tests)

---

### Milestone 4: AI Assistant & Multi-Turn Translator AI Chat CRUDS (`UC-04`, `UC-05`, `UC-09`)

**Traceability:** CPMK 3 (CRUDS #4, #5), OpenRouter.ai / Gemini server-side integration; `FR-013`–`FR-020`

- [ ] Unified `aiProvider.service.js` supporting **OpenRouter.ai** and **Gemini API** over HTTPS (server-side API key only, 30s timeout, zero PII sent, `502`/`504` on failure)
- [ ] **AI Explanations CRUDS** (`/api/v1/ai/ask`, `/api/v1/ai/history`, `/api/v1/ai/history/:id`) — `STUDENT`-only, owner-scoped (`404` for other users)
- [ ] **AI Translator Chat CRUDS** (`/api/v1/chat/sessions`, `/api/v1/chat/sessions/:id`, `/api/v1/chat/sessions/:id/messages`):
  - [ ] Multi-turn conversation context sent to AI provider
  - [ ] Modes: `CASUAL_TRANSLATE`, `FORMAL_TRANSLATE`, `CULTURE_BUDDY`
  - [ ] Stores `original_text`, `translated_text`, `cultural_note`, `provider`
  - [ ] Full search/filter (`q`, `mode`), rename/mode update, and cascade delete
- [ ] Swagger annotations + mocked AI provider Jest/Supertest tests

---

### Milestone 5: File Upload & Media Management CRUDS (`UC-12`, Slide 10)

**Traceability:** PWS Slide 10 (Multer); CPMK 3 (CRUDS #7)

- [ ] Install `multer` (+ Supabase Storage adapter option for Vercel serverless persistence)
- [ ] Upload middleware validating MIME type (`image/jpeg`, `image/png`, `image/webp`) and max size (`5 MB`)
- [ ] **Media CRUDS** (`/api/v1/media`): `POST` upload, `GET` list/search (`q`, `place_id`), `GET /:id`, `PATCH /:id` caption/place link, `DELETE /:id`
- [ ] Swagger `multipart/form-data` docs + Jest/Supertest upload/validation tests

---

### Milestone 6: API Security Hardening, Gateway Verification & Postman Collection

**Traceability:** CPMK 4 (30%), CPMK 3 (5% docs)

- [ ] Complete **Postman Collection + Environment** (`docs/postman/`) covering all happy paths & error cases (`400`, `401`, `403`, `404`, `409`, `413`, `422`, `429`, `502`, `504`)
- [ ] Verify rate-limiting (`429`), `helmet` headers, CORS allowlist, and Vercel Edge Middleware auth pre-check
- [ ] Security audit: zero secrets committed, SQL injection safe (Sequelize parameterized), bcrypt cost verified, no PII sent to AI

---

### Milestone 7: Android Client Integration (Jetpack Compose)

**Traceability:** PAM SRS v0.2 (`UC-01`–`UC-09`, `UC-11`)

- [ ] Kotlin, Jetpack Compose (Material 3), MVVM (`StateFlow`), Navigation Compose, Retrofit/OkHttp + `Authenticator` silent refresh, DataStore (no Room)
- [ ] Auth screens, role-based bottom nav, Local Guide + tags + Bookmarks, AI Assistant & History + UTF-8 `.txt` export/viewer, **Translator AI Chat UI**

---

### Milestone 8: Cloud & VPS Deployment (Dual Deployment Bonus)

**Traceability:** PWS Slide 16 (Vercel + Supabase) & UCP 2 CPMK 5 (VPS + Tailscale + PM2 + Nginx)

- [ ] **Cloud Path:** Provision **Supabase PostgreSQL**, run migrations & seeders, deploy backend to **Vercel** with env vars, verify live URL + online `/api-docs`
- [ ] **Private Network / VPS Path:** Configure **Tailscale** private mesh, VPS **PM2** ecosystem (`ecosystem.config.js`), **Nginx** reverse proxy, env vars, and end-to-end verification

---

### Milestone 9: Final Verification, Coverage, Demo Prep & Submission (Meetings 15 & 16)

**Traceability:** CPMK 5 (30%), PWS Slides 17–18

- [ ] Full Jest + Supertest run with coverage report (`npm run test:coverage`)
- [ ] Confirm **≥ 25–30 incremental Git commits**, up-to-date `README.md` weekly progress log, and repo naming (`Last4StudentID_ProjectName_PWS`)
- [ ] Export ERD & Use Case diagram links (G-Docs), live Vercel link, and GitHub repo link for submission
- [ ] Prepare troubleshooting & individual code-review walkthrough notes for the 15–30 min presentation & technical interview

---

## 4. Open Points & Decisions

| ID | Topic | Status / Plan |
| --- | --- | --- |
| `O-01` | PostgreSQL / Supabase credentials | Pending user `.env` (`DATABASE_URL` or local PG) to execute live `npm run db:migrate && npm run db:seed` |
| `O-02` | AI provider key (`OPENROUTER_API_KEY` / `GEMINI_API_KEY`) | Needed for live Milestone 4 testing; unit/integration tests will mock HTTP calls |
| `O-03` | File storage in Vercel production | Use local `uploads/` in dev/VPS and Supabase Storage in Vercel serverless (Milestone 5) |
| `O-04` | Repository naming | Rename GitHub repo to `Last4StudentID_IndoFriendly_PWS` before submission (Slide 17) |
