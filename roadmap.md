# IndoFriendly Development Roadmap

> **Document Baseline:** `INDOFRIENDLY-SRS-v0.2` (Issued December 05, 2026)  
> **Project:** IndoFriendly — Language, culture, and local guide companion for international students in Indonesia  
> **Course:** Mobile Application Development 2026 – Final Project, Universitas Muhammadiyah Yogyakarta  
> **Author:** Nimra Tariq

---

## 1. Scope Summary

IndoFriendly v0.2 is a self-contained academic system consisting of:

- **Android Client:** Kotlin, Jetpack Compose (Material 3), MVVM (`StateFlow`), Navigation Compose, Retrofit/OkHttp (with `Authenticator` silent token refresh), DataStore (tokens & role), and app-private local file storage (`exports/`). Target: Android 8.0 (API 26) or higher.
- **Backend API:** PHP 8.x REST API running on XAMPP (Apache + MySQL `utf8mb4`), PDO with prepared statements, HS256 JWT access tokens (15 min), and rotating opaque refresh tokens (7 days, SHA-256 hashed).
- **External Service:** Gemini API over HTTPS, invoked **only** by the PHP backend so the API key stays server-side.
- **User Roles:** `STUDENT` (International Student — primary user class, public registration) and `ADMIN` (seeded via database script only; no admin registration or promotion).
- **Core Features (4):**
  1. Authentication and Session Management
  2. Role-Based Access Control (RBAC)
  3. AI Language and Culture Assistant (full CRUDS + local `.txt` export/viewer)
  4. Local Guide (full CRUDS for Admin; browse/search/detail for both roles)
- **Use Cases (8):** `UC-01` Register, `UC-02` Login (incl. silent token refresh), `UC-03` Logout, `UC-04` Ask AI, `UC-05` Manage AI History, `UC-06` Browse and Search Local Guide, `UC-07` Manage Places, `UC-08` Export AI History to Local File.

### Existing Workspace Scaffolding (`d:\PWSfinal\backend`)

The following starter files already exist in the backend repository (unmodified during documentation generation):

- `config/`: `config.example.php`, `config.php`
- `database/`: `schema.sql`, `seed.sql`
- `public/`: `.htaccess`, `index.php`
- `src/`: `ApiException.php`, `App.php`, `Auth.php`, `Database.php`, `Jwt.php`, `Request.php`, `Controllers/HealthController.php`

---

## 2. Architecture & Analysis Documentation Index

| Artifact | Path | SRS Reference |
| --- | --- | --- |
| Entity Relationship Diagram (Mermaid) | [docs/erd.md](docs/erd.md) | Figure B-4, Sections 6.1–6.3 |
| Use Case Diagram | [docs/use-case-diagram.puml](docs/use-case-diagram.puml) | Figure B-1 |
| System Architecture Diagram | [docs/system-architecture.puml](docs/system-architecture.puml) | Figure B-2 |
| Class Diagram | [docs/class-diagram.puml](docs/class-diagram.puml) | Figure B-3 |
| Sequence Diagrams (15 files) | [docs/sequence/](docs/sequence/) | Figures B-5 to B-19 |
| Activity Diagrams (15 files) | [docs/activity/](docs/activity/) | Figures B-20 to B-34 |

### Sequence Diagrams (`docs/sequence/`)

- [b5-1-uc01-register.puml](docs/sequence/b5-1-uc01-register.puml) — B.5.1 UC-01 Register (Figure B-5)
- [b5-2-uc02-login-request.puml](docs/sequence/b5-2-uc02-login-request.puml) — B.5.2 UC-02 Login: Login Request (Figure B-6)
- [b5-3-uc02-silent-token-refresh.puml](docs/sequence/b5-3-uc02-silent-token-refresh.puml) — B.5.3 UC-02 Login: Silent Token Refresh (Figure B-7)
- [b5-4-uc03-logout.puml](docs/sequence/b5-4-uc03-logout.puml) — B.5.4 UC-03 Logout (Figure B-8)
- [b5-5-uc04-ask-ai.puml](docs/sequence/b5-5-uc04-ask-ai.puml) — B.5.5 UC-04 Ask AI (Figure B-9)
- [b5-6-uc05-ai-history-view-search.puml](docs/sequence/b5-6-uc05-ai-history-view-search.puml) — B.5.6 UC-05 Manage AI History: View and Search (Figure B-10)
- [b5-7-uc05-ai-history-edit-note.puml](docs/sequence/b5-7-uc05-ai-history-edit-note.puml) — B.5.7 UC-05 Manage AI History: Edit Personal Note (Figure B-11)
- [b5-8-uc05-ai-history-delete-entry.puml](docs/sequence/b5-8-uc05-ai-history-delete-entry.puml) — B.5.8 UC-05 Manage AI History: Delete Entry (Figure B-12)
- [b5-9-uc06-local-guide-list-filter.puml](docs/sequence/b5-9-uc06-local-guide-list-filter.puml) — B.5.9 UC-06 Browse and Search Local Guide: List and Filter (Figure B-13)
- [b5-10-uc06-local-guide-place-detail.puml](docs/sequence/b5-10-uc06-local-guide-place-detail.puml) — B.5.10 UC-06 Browse and Search Local Guide: Place Detail (Figure B-14)
- [b5-11-uc07-manage-places-add.puml](docs/sequence/b5-11-uc07-manage-places-add.puml) — B.5.11 UC-07 Manage Places: Add Place (Figure B-15)
- [b5-12-uc07-manage-places-edit.puml](docs/sequence/b5-12-uc07-manage-places-edit.puml) — B.5.12 UC-07 Manage Places: Edit Place (Figure B-16)
- [b5-13-uc07-manage-places-delete.puml](docs/sequence/b5-13-uc07-manage-places-delete.puml) — B.5.13 UC-07 Manage Places: Delete Place (Figure B-17)
- [b5-14-uc08-export-ai-history-export.puml](docs/sequence/b5-14-uc08-export-ai-history-export.puml) — B.5.14 UC-08 Export AI History: Export to File (Figure B-18)
- [b5-15-uc08-export-ai-history-view-files.puml](docs/sequence/b5-15-uc08-export-ai-history-view-files.puml) — B.5.15 UC-08 Export AI History: View Exported Files (Figure B-19)

### Activity Diagrams (`docs/activity/`)

- [b6-1-uc01-register.puml](docs/activity/b6-1-uc01-register.puml) — B.6.1 UC-01 Register (Figure B-20)
- [b6-2-uc02-login-request.puml](docs/activity/b6-2-uc02-login-request.puml) — B.6.2 UC-02 Login: Login Request (Figure B-21)
- [b6-3-uc02-session-restore-silent-refresh.puml](docs/activity/b6-3-uc02-session-restore-silent-refresh.puml) — B.6.3 UC-02 Login: Session Restore and Silent Refresh (Figure B-22)
- [b6-4-uc03-logout.puml](docs/activity/b6-4-uc03-logout.puml) — B.6.4 UC-03 Logout (Figure B-23)
- [b6-5-uc04-ask-ai.puml](docs/activity/b6-5-uc04-ask-ai.puml) — B.6.5 UC-04 Ask AI (Figure B-24)
- [b6-6-uc05-ai-history-view-search.puml](docs/activity/b6-6-uc05-ai-history-view-search.puml) — B.6.6 UC-05 Manage AI History: View and Search (Figure B-25)
- [b6-7-uc05-ai-history-edit-note.puml](docs/activity/b6-7-uc05-ai-history-edit-note.puml) — B.6.7 UC-05 Manage AI History: Edit Personal Note (Figure B-26)
- [b6-8-uc05-ai-history-delete-entry.puml](docs/activity/b6-8-uc05-ai-history-delete-entry.puml) — B.6.8 UC-05 Manage AI History: Delete Entry (Figure B-27)
- [b6-9-uc06-local-guide-list-filter.puml](docs/activity/b6-9-uc06-local-guide-list-filter.puml) — B.6.9 UC-06 Browse and Search Local Guide: List and Filter (Figure B-28)
- [b6-10-uc06-local-guide-place-detail.puml](docs/activity/b6-10-uc06-local-guide-place-detail.puml) — B.6.10 UC-06 Browse and Search Local Guide: Place Detail (Figure B-29)
- [b6-11-uc07-manage-places-add.puml](docs/activity/b6-11-uc07-manage-places-add.puml) — B.6.11 UC-07 Manage Places: Add Place (Figure B-30)
- [b6-12-uc07-manage-places-edit.puml](docs/activity/b6-12-uc07-manage-places-edit.puml) — B.6.12 UC-07 Manage Places: Edit Place (Figure B-31)
- [b6-13-uc07-manage-places-delete.puml](docs/activity/b6-13-uc07-manage-places-delete.puml) — B.6.13 UC-07 Manage Places: Delete Place (Figure B-32)
- [b6-14-uc08-export-ai-history-export.puml](docs/activity/b6-14-uc08-export-ai-history-export.puml) — B.6.14 UC-08 Export AI History: Export to File (Figure B-33)
- [b6-15-uc08-export-ai-history-view-files.puml](docs/activity/b6-15-uc08-export-ai-history-view-files.puml) — B.6.15 UC-08 Export AI History: View Exported Files (Figure B-34)

---

## 3. Milestones

### Milestone 0: Foundation, SRS Alignment & Documentation

**Traceability:** SRS v0.2 Appendix B, Section 2.5, Section 6.4 (`GET /api/v1/health`)

- [x] Read and baseline `INDOFRIENDLY-SRS-v0.2`
- [x] Generate Mermaid ERD (`docs/erd.md`)
- [x] Generate Use Case, System Architecture, and Class diagrams in PUML (`docs/*.puml`)
- [x] Generate all 15 Sequence diagrams (`docs/sequence/*.puml`)
- [x] Generate all 15 Activity diagrams (`docs/activity/*.puml`)
- [x] Generate this roadmap (`roadmap.md`)
- [x] Verify existing backend scaffolding (`config/`, `database/`, `public/`, `src/`) — PHP 8.5.13 lint clean (0 errors)
- [x] Confirm `GET /api/v1/health` responds with the standard JSON envelope (`success`, `message`, `data`, `errors`) — verified via PHP CLI test harness (live Apache check pending until XAMPP is started)

**Exit Criteria:** All analysis diagrams match SRS v0.2; backend skeleton runs locally on XAMPP and returns HTTP 200 on `GET /api/v1/health`.

---

### Milestone 1: Database Schema, Seed Data & Core Backend Infrastructure

**Traceability:** Sections 4.4, 6.1–6.3; `NFR-006`, `NFR-007`, `NFR-011`, `NFR-015`

- [x] Review and finalize `database/schema.sql` for MySQL `utf8mb4`:
  - [x] `users` (`id`, `name`, `email` UNIQUE, `password_hash`, `role` ENUM, `home_country` NULL, `created_at`, `updated_at`)
  - [x] `auth_tokens` (`id`, `user_id` FK `ON DELETE CASCADE`, `token_hash` CHAR(64) UNIQUE, `expires_at`, `revoked_at` NULL, `created_at`)
  - [x] `categories` (`id`, `name` UNIQUE, `group_type` ENUM, `description`, `created_at`)
  - [x] `places` (`id`, `category_id` FK `ON DELETE RESTRICT`, `created_by` FK `ON DELETE RESTRICT`, `name`, `address`, `area`, `description`, `price_level` ENUM, `country_or_cuisine` NULL, `taste_tag` NULL, `opening_hours` NULL, `contact_info` NULL, `created_at`, `updated_at`)
  - [x] `ai_explanations` (`id`, `user_id` FK `ON DELETE CASCADE`, `topic` ENUM, `question` VARCHAR(500), `answer` TEXT, `personal_note` VARCHAR(500) NULL, `created_at`, `updated_at`)
- [x] Verify required indexes (`users.email`, `users.role`, `places.name`, `places.price_level`, `places.country_or_cuisine`, `ai_explanations(user_id, created_at)`, `ai_explanations.topic`, `auth_tokens.token_hash`, `auth_tokens.expires_at`, and all FKs)
- [x] Review and finalize seed scripts (`database/seed.sql`, `database/seed_admin.php`, `database/seed_places.sql`):
  - [x] 5 seeded categories (`Budget Groceries`, `Imported Groceries`, `Cultural Clothing (Buy)`, `Cultural Clothing (Rent)`, `Restaurants`)
  - [x] 1 seeded `ADMIN` account (`home_country = NULL`) via CLI-only idempotent `database/seed_admin.php`
  - [x] 20 curated Yogyakarta places (4 per category) in idempotent `database/seed_places.sql` (resolves Issue `C-04`)
- [x] Confirm core PHP infrastructure:
  - [x] PDO connection using bound prepared statements (`NFR-006`)
  - [x] Uniform JSON response envelope (`success`, `message`, `data`, `errors`)
  - [x] Secrets (`GEMINI_API_KEY`, `JWT_SECRET`, DB credentials) kept outside public docroot and excluded from Git (`NFR-007`)
  - [x] HS256 JWT encode/verify helper & RBAC middleware (`Auth.php`, `Jwt.php`) — 14/14 CLI unit checks passed
  - [x] Apache `.htaccess` routing to `public/index.php`
- [ ] Run live XAMPP MySQL import (`schema.sql` → `seed.sql` → `seed_admin.php` → `seed_places.sql`), re-run idempotency check, and verify FK delete rules (`ON DELETE RESTRICT` / `ON DELETE CASCADE`) once XAMPP MySQL is started

**Exit Criteria:** Schema and seed scripts import cleanly into XAMPP MySQL with zero errors; FK delete rules enforced; core router, PDO, and JWT helpers verified.

---

### Milestone 2: Authentication, Session Management & RBAC API

**Traceability:** `UC-01`, `UC-02`, `UC-03`; `FR-001`–`FR-012`; `NFR-001`, `NFR-004`, `NFR-005`, `NFR-009`

- [ ] `POST /api/v1/auth/register` (`FR-001`, `FR-007`):
  - [ ] Validate `name` (2–100 chars), unique valid `email`, `home_country` (2–80 chars), `password` (≥ 8 chars, ≥ 1 letter & 1 digit)
  - [ ] Reject any attempt to supply/set `role` (422); force `STUDENT`
  - [ ] Store bcrypt hash via `password_hash()` (`NFR-004`)
  - [ ] Return `409` on duplicate email, `422` on validation errors, `201` with profile on success
- [ ] `POST /api/v1/auth/login` (`FR-002`):
  - [ ] Verify email & password; return uniform `401` `"Invalid email or password"` on failure
  - [ ] Issue 15-min HS256 JWT (`user_id`, `role`, `exp`) + 7-day opaque refresh token
  - [ ] Persist only SHA-256 hash of refresh token in `auth_tokens`
  - [ ] Return `200` with `accessToken`, `refreshToken`, `role`, and `profile`
- [ ] `POST /api/v1/auth/refresh` (`FR-003`):
  - [ ] Verify refresh token hash exists, `revoked_at IS NULL`, and not expired
  - [ ] Rotate atomically: revoke old token, insert new token hash, issue new JWT + refresh token
  - [ ] Return `401` on invalid/revoked/expired token
- [ ] `POST /api/v1/auth/logout` (`FR-006`):
  - [ ] Revoke matching refresh token by setting `revoked_at = NOW()` (idempotent `200`)
- [ ] `GET /api/v1/me` (`FR-008`, `FR-012`):
  - [ ] Require valid Bearer JWT; return authenticated user's profile (`name`, `email`, `role`, `home_country`)
- [ ] Enforce global auth (`401`) on all endpoints except `/health` and the four `/auth/*` routes (`FR-008`)

**Exit Criteria:** Register, login, multi-session refresh rotation, logout revocation, and `/me` work end-to-end; invalid/expired tokens return `401`; password hashes are never returned or logged.

---

### Milestone 3: Local Guide API — Categories & Places CRUDS

**Traceability:** `UC-06`, `UC-07`; `FR-009`, `FR-024`–`FR-030`; `NFR-001`, `NFR-009`, `NFR-011`

- [ ] `GET /api/v1/categories` (`FR-024`):
  - [ ] Accessible to `STUDENT` and `ADMIN`
  - [ ] Return all 5 seeded categories with `id`, `name`, `group_type`, `description`, and dynamically calculated `place_count`
- [ ] `GET /api/v1/places` (`FR-025`, `FR-026`):
  - [ ] Accessible to both roles; sorted by `name`
  - [ ] Support optional `q` (case-insensitive across `name`, `description`, `address`, `area`, `country_or_cuisine`, `taste_tag`), `category_id`, and `price_level` combined with `AND`
- [ ] `GET /api/v1/places/{id}` (`FR-027`):
  - [ ] Return full place record joined with category info; `404` if not found
- [ ] `POST /api/v1/places` (`FR-009`, `FR-028`, `ADMIN` only):
  - [ ] Return `403` for `STUDENT`
  - [ ] Validate required (`name` 3–150, existing `category_id`, `address` ≤ 255, `area` ≤ 100, `description`, `price_level` enum) and optional (`country_or_cuisine` ≤ 80, `taste_tag` ≤ 50, `opening_hours` ≤ 100, `contact_info` ≤ 100) fields; `422` with field errors
  - [ ] Set `created_by` to authenticated admin ID; return `201`
- [ ] `PATCH /api/v1/places/{id}` (`FR-009`, `FR-029`, `ADMIN` only):
  - [ ] Validate with same rules as `POST`; update `updated_at`; return `404` if missing, `403` if `STUDENT`
- [ ] `DELETE /api/v1/places/{id}` (`FR-009`, `FR-030`, `ADMIN` only):
  - [ ] Hard delete; return `200` on success, `404` if missing, `403` if `STUDENT`

**Exit Criteria:** Both roles can browse/filter/view categories and places; only `ADMIN` can create/update/delete; `STUDENT` receives `403` on mutations.

---

### Milestone 4: AI Language & Culture Assistant API

**Traceability:** `UC-04`, `UC-05`; `FR-009`, `FR-010`, `FR-013`–`FR-020`; `NFR-002`, `NFR-003`, `NFR-010`, `NFR-012`

- [ ] Server-side Gemini API client (Section 6.5):
  - [ ] Read API key and model name from server config outside docroot (`FR-015`, Issue `C-01`)
  - [ ] Apply fixed system instruction for casual everyday Bahasa Indonesia, formal alternative when appropriate, English explanation, and do's/don'ts for `CULTURE` (`FR-014`)
  - [ ] Send **only** `topic` and `question` — never user PII (`NFR-010`)
  - [ ] Enforce 30-second HTTPS timeout (`FR-016`)
- [ ] `POST /api/v1/ai/ask` (`STUDENT` only):
  - [ ] Return `403` for `ADMIN`
  - [ ] Validate `topic` (`TRANSLATION` default or `CULTURE`) and trimmed `question` (1–500 chars)
  - [ ] On Gemini error or empty answer → return `502` without saving; on timeout → return `504` without saving (`FR-016`, `NFR-012`)
  - [ ] On success → insert into `ai_explanations` and return `201`
- [ ] `GET /api/v1/ai/history` (`FR-010`, `FR-018`, `STUDENT` only):
  - [ ] Return only authenticated student's entries, newest first
  - [ ] Optional `q` (case-insensitive across `question`, `answer`, `personal_note`) and `topic` combined with `AND`
- [ ] `GET /api/v1/ai/history/{id}` (`FR-010`, `FR-018`, `STUDENT` only):
  - [ ] Return `404` if missing or owned by another user
- [ ] `PATCH /api/v1/ai/history/{id}` (`FR-010`, `FR-019`, `STUDENT` only):
  - [ ] Allow updating **only** `personal_note` (0–500 chars); update `updated_at`; `404` for other users' entries
- [ ] `DELETE /api/v1/ai/history/{id}` (`FR-010`, `FR-020`, `STUDENT` only):
  - [ ] Hard delete owner's entry; `404` if missing or owned by another user

**Exit Criteria:** AI ask/history CRUDS works with live Gemini API; failed Gemini calls save zero rows; cross-user access returns `404`; `ADMIN` receives `403`; API key never leaks.

---

### Milestone 5: Android Client Foundation & Authentication

**Traceability:** `UC-01`–`UC-03`; `FR-001`–`FR-006`, `FR-011`, `FR-012`; `NFR-008`, `NFR-013`, `NFR-014`, `NFR-017`

- [ ] Set up Kotlin Android project (`minSdk = 26`, Jetpack Compose Material 3, MVVM + `StateFlow`, Navigation Compose, **no Room**)
- [ ] Configure `network_security_config.xml` for local HTTP cleartext to XAMPP host (`10.0.2.2` on emulator / LAN IP on device)
- [ ] Implement DataStore token storage (access token, refresh token, role) (`NFR-008`)
- [ ] Implement Retrofit + OkHttp client:
  - [ ] Auth header interceptor attaching `Authorization: Bearer <JWT>`
  - [ ] OkHttp `Authenticator` calling `POST /auth/refresh` once on `401`, rotating tokens, retrying original request once, or clearing tokens and redirecting to Login with `"Please log in again"` (`FR-004`)
- [ ] Implement Navigation Compose graphs: auth graph (`Login`, `Register`) and role-based main graph (`FR-011`):
  - [ ] `STUDENT` bottom navigation: Assistant, History, Guide, Profile
  - [ ] `ADMIN` bottom navigation: Places, Profile
- [ ] Implement session restore on app launch (`FR-005`)
- [ ] Implement `Login`, `Register` (with password confirmation match check), and `Profile` (with Logout clearing back stack even on network failure) screens

**Exit Criteria:** Registration, login, session restore, silent refresh, role-isolated navigation, and logout all work on emulator/device against XAMPP.

---

### Milestone 6: Android Client — AI Assistant, History CRUDS & Local File Export

**Traceability:** `UC-04`, `UC-05`, `UC-08`; `FR-013`–`FR-023`; Section 6.6; `NFR-003`, `NFR-012`, `NFR-014`

- [ ] `Assistant` screen (`FR-013`, `FR-017`):
  - [ ] Topic selector (`TRANSLATION` default / `CULTURE`), question input (1–500 chars validation)
  - [ ] Loading indicator, answer card with mandatory notice: `"AI-generated answer. Please double-check important information with local people."`
  - [ ] Error state with Retry button preserving typed question
- [ ] `History` screen (`FR-018`):
  - [ ] Search field (`q`), topic filter, newest-first list, loading/empty/error states
  - [ ] `Export` button and link to `Exported Files`
- [ ] `History Detail` screen (`FR-019`, `FR-020`):
  - [ ] Read-only question, answer, topic; editable `personal_note` (0–500 chars)
  - [ ] Delete action with confirmation dialog
- [ ] Local file export & reader (`FR-021`–`FR-023`, Section 6.6):
  - [ ] Write matching entries to app-private `exports/IndoFriendly_AI_History_<yyyyMMdd_HHmmss>.txt` (UTF-8) with student name & export time header
  - [ ] Handle empty list (`"No entries to export"`, create no file) and write errors (`"Export failed"`, delete any partial file)
  - [ ] `Exported Files` screen listing files newest-first with in-app text viewer and `"Cannot open file"` error handling

**Exit Criteria:** Full AI History CRUDS plus offline-readable `.txt` export and viewer pass all flows without requiring Android storage permissions.

---

### Milestone 7: Android Client — Local Guide & Admin Place Management

**Traceability:** `UC-06`, `UC-07`; `FR-024`–`FR-030`; `NFR-014`

- [ ] `Guide` (`STUDENT`) & `Places` (`ADMIN`) screens (`FR-024`–`FR-026`):
  - [ ] Category filter chips with `place_count`, keyword search field, price level filter (`BUDGET`, `MODERATE`, `PREMIUM`)
  - [ ] Loading, empty, and error states
  - [ ] Hide Add/Edit/Delete controls from `STUDENT` (`FR-011`)
- [ ] `Place Detail` screen (`FR-027`):
  - [ ] Display name, category, address, area, description, price level, country/cuisine, taste tag, opening hours, contact info
- [ ] `Place Form` screen (`ADMIN`, `FR-028`, `FR-029`):
  - [ ] Reuse form for Add and Edit with client-side & server-side field-level validation (`422`)
- [ ] Delete place action (`ADMIN`, `FR-030`) with confirmation dialog and list refresh

**Exit Criteria:** Both roles can browse/filter/inspect places cleanly; Admin completes Add, Edit, and Delete with immediate UI refresh.

---

### Milestone 8: Verification, Compliance & Demo Readiness

**Traceability:** Sections 2.6, 5, 6.7, 6.8, Appendix C

- [ ] Verify all Functional Requirements (`FR-001`–`FR-030`) including negative paths (`401`, `403`, `404`, `409`, `422`, `502`, `504`)
- [ ] Verify all Nonfunctional Requirements (`NFR-001`–`NFR-017`), including performance targets (< 2s normal API, typical < 15s / 30s timeout for AI)
- [ ] Complete Lecturer Technical Compliance checklist (Section 6.8):
  - [ ] Auth: Register, Login, 15-min JWT + 7-day rotating refresh token
  - [ ] Authorization: Role-based UI & API (`ADMIN`, `STUDENT`)
  - [ ] Navigation: Navigation Compose only
  - [ ] State Management: MVVM with `StateFlow` (no API calls in composables)
  - [ ] Data: 4 primary entities (`users`, `categories`, `places`, `ai_explanations`) + `auth_tokens`
  - [ ] CRUDS: Full CRUDS for Places and AI History
  - [ ] REST API: Retrofit JSON calls to PHP REST API + backend Gemini integration
  - [ ] Database: MySQL via PDO (**no Room**)
  - [ ] File storage: Save and read local UTF-8 `.txt` exports
  - [ ] UI/UX: Jetpack Compose (Material 3) with loading/empty/error states
  - [ ] GitHub: At least 30 gradual commits & up-to-date `README.md` feature checklist
- [ ] Configure LAN demo environment: Windows Firewall allowing Apache inbound on private network, XAMPP internet access for Gemini, device connected to same Wi-Fi/LAN
- [ ] Resolve all Appendix C open issues (see Section 5 below)
- [ ] Keep `INDOFRIENDLY-SRS-v0.2` and code aligned if any requirement changes during implementation

**Exit Criteria:** Full demo runs cleanly from Android device/emulator to XAMPP host over LAN with documented setup instructions in `README.md`.

---

## 4. Explicitly Excluded Features (Out of Scope for v0.2)

Per SRS Section 6.9, the following must **not** be added to v0.2 without a formal SRS revision:

- Buddy chat between users, or a separate saved-phrases / customs module
- Local student role, or any UI/API path to register or promote an Admin
- Category management (create, edit, delete)
- Offline mode, local database, or Room
- Push notifications and background polling
- Password reset, email verification, and social login
- Admin user management screen
- Image upload, maps/GPS integration, ratings/reviews, and payments
- Calling the Gemini API directly from the Android app
- Cloud hosting of the backend or database

---

## 5. Open Issues Tracker (Appendix C)

| ID | Topic | Open Point | Planned Resolution |
| --- | --- | --- | --- |
| `C-01` | Gemini model and quota | Exact Gemini model name and free usage quota not fixed yet | Read model name from server config; confirm quota before demo |
| `C-02` | Minimum Android version | Android 8.0 (API level 26) is an assumption | Confirm against demo device/emulator |
| `C-03` | UI wireframes | Wireframes are not part of v0.2 | Add wireframes in a later SRS revision if needed |
| `C-04` | Initial place data | Final list of ~20 Yogyakarta places not compiled yet | Resolved — 20 curated Yogyakarta places seeded in `database/seed_places.sql` (Milestone 1) |
