# IndoFriendly Entity Relationship Diagram (ERD)

> **Baseline:** Aligned with **PWS Final Project Guidelines (Slides 1–18)**, **UCP 2 OBE Rubric (CPMK 3–5)**, **PAM SRS v0.2**, and **AI Translator Chat**  
> **Database:** PostgreSQL (Supabase / Local), managed via **Sequelize ORM** with versioned migrations & idempotent seeders  
> **Schema Coverage:** **11 tables** (1:N + M:N relationships) supporting **7 full CRUDS features**

```mermaid
erDiagram
    USERS ||--o{ AUTH_TOKENS : "has sessions"
    USERS ||--o{ PLACES : "created by (ADMIN)"
    USERS ||--o{ AI_EXPLANATIONS : "asks (STUDENT)"
    USERS ||--o{ CHAT_SESSIONS : "owns translator chats"
    USERS ||--o{ BOOKMARKS : "saves places"
    USERS ||--o{ MEDIA_FILES : "uploads"

    CATEGORIES ||--o{ PLACES : "classifies"
    PLACES ||--o{ PLACE_TAGS : "tagged with"
    TAGS ||--o{ PLACE_TAGS : "labels"
    PLACES ||--o{ BOOKMARKS : "bookmarked in"
    PLACES |o--o{ MEDIA_FILES : "has media"

    CHAT_SESSIONS ||--o{ CHAT_MESSAGES : "contains turns"

    USERS {
        int id PK "SERIAL, NOT NULL"
        varchar name "VARCHAR(100), NOT NULL"
        varchar email UK "VARCHAR(191), UNIQUE, NOT NULL"
        varchar password_hash "VARCHAR(255), NOT NULL (bcrypt)"
        enum role "ADMIN | STUDENT, DEFAULT STUDENT"
        varchar home_country "VARCHAR(80), NULL"
        varchar avatar_url "VARCHAR(500), NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    AUTH_TOKENS {
        int id PK "SERIAL, NOT NULL"
        int user_id FK "NOT NULL, ON DELETE CASCADE"
        char token_hash UK "CHAR(64), UNIQUE, NOT NULL (SHA-256)"
        timestamptz expires_at "NOT NULL (7 days)"
        timestamptz revoked_at "NULL"
        timestamptz created_at "NOT NULL"
    }

    CATEGORIES {
        int id PK "SERIAL, NOT NULL"
        varchar name UK "VARCHAR(100), UNIQUE, NOT NULL"
        enum group_type "GROCERY | CLOTHING | RESTAURANT"
        varchar description "VARCHAR(255), NOT NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    PLACES {
        int id PK "SERIAL, NOT NULL"
        int category_id FK "NOT NULL, ON DELETE RESTRICT"
        int created_by FK "NOT NULL, ON DELETE RESTRICT"
        varchar name "VARCHAR(150), NOT NULL"
        varchar address "VARCHAR(255), NOT NULL"
        varchar area "VARCHAR(100), NOT NULL"
        text description "TEXT, NOT NULL"
        enum price_level "BUDGET | MODERATE | PREMIUM"
        varchar country_or_cuisine "VARCHAR(80), NULL"
        varchar taste_tag "VARCHAR(50), NULL"
        varchar opening_hours "VARCHAR(100), NULL"
        varchar contact_info "VARCHAR(100), NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    TAGS {
        int id PK "SERIAL, NOT NULL"
        varchar name UK "VARCHAR(60), UNIQUE, NOT NULL"
        varchar slug UK "VARCHAR(60), UNIQUE, NOT NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    PLACE_TAGS {
        int place_id PK,FK "NOT NULL, ON DELETE CASCADE"
        int tag_id PK,FK "NOT NULL, ON DELETE CASCADE"
        timestamptz created_at "NOT NULL"
    }

    AI_EXPLANATIONS {
        int id PK "SERIAL, NOT NULL"
        int user_id FK "NOT NULL, ON DELETE CASCADE"
        enum topic "TRANSLATION | CULTURE"
        varchar question "VARCHAR(500), NOT NULL"
        text answer "TEXT, NOT NULL"
        varchar personal_note "VARCHAR(500), NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    CHAT_SESSIONS {
        int id PK "SERIAL, NOT NULL"
        int user_id FK "NOT NULL, ON DELETE CASCADE"
        varchar title "VARCHAR(150), NOT NULL"
        varchar source_lang "VARCHAR(10), DEFAULT 'en'"
        varchar target_lang "VARCHAR(10), DEFAULT 'id'"
        enum mode "CASUAL_TRANSLATE | FORMAL_TRANSLATE | CULTURE_BUDDY"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    CHAT_MESSAGES {
        int id PK "SERIAL, NOT NULL"
        int session_id FK "NOT NULL, ON DELETE CASCADE"
        enum sender "USER | ASSISTANT"
        text original_text "TEXT, NOT NULL"
        text translated_text "TEXT, NULL"
        text cultural_note "TEXT, NULL"
        enum provider "OPENROUTER | GEMINI, NULL"
        timestamptz created_at "NOT NULL"
    }

    BOOKMARKS {
        int id PK "SERIAL, NOT NULL"
        int user_id FK "NOT NULL, ON DELETE CASCADE"
        int place_id FK "NOT NULL, ON DELETE CASCADE"
        varchar note "VARCHAR(500), NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    MEDIA_FILES {
        int id PK "SERIAL, NOT NULL"
        int uploaded_by FK "NOT NULL, ON DELETE CASCADE"
        int place_id FK "NULL, ON DELETE SET NULL"
        varchar original_name "VARCHAR(255), NOT NULL"
        varchar stored_name "VARCHAR(255), NOT NULL"
        varchar mime_type "VARCHAR(100), NOT NULL"
        int size_bytes "INTEGER, NOT NULL"
        varchar storage_path "VARCHAR(500), NOT NULL"
        varchar public_url "VARCHAR(500), NULL"
        varchar caption "VARCHAR(255), NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }
```

> **Note:** `categories.place_count` is calculated dynamically by `GET /api/v1/categories` and is **not** stored as a column.

---

## Foreign Key & Delete Rules

| Relationship | Type | Foreign Key | Delete Rule |
| --- | --- | --- | --- |
| User → Auth Token | 1:N | `auth_tokens.user_id` → `users.id` | `ON DELETE CASCADE` |
| Category → Place | 1:N | `places.category_id` → `categories.id` | `ON DELETE RESTRICT` |
| Admin (User) → Place | 1:N | `places.created_by` → `users.id` | `ON DELETE RESTRICT` |
| Place ↔ Tag (`place_tags`) | **M:N** | `place_tags.place_id` → `places.id`, `place_tags.tag_id` → `tags.id` | `ON DELETE CASCADE` |
| User → AI Explanation | 1:N | `ai_explanations.user_id` → `users.id` | `ON DELETE CASCADE` |
| User → Chat Session | 1:N | `chat_sessions.user_id` → `users.id` | `ON DELETE CASCADE` |
| Chat Session → Chat Message | 1:N | `chat_messages.session_id` → `chat_sessions.id` | `ON DELETE CASCADE` |
| User → Bookmark | 1:N | `bookmarks.user_id` → `users.id` | `ON DELETE CASCADE` |
| Place → Bookmark | 1:N | `bookmarks.place_id` → `places.id` | `ON DELETE CASCADE` |
| User → Media File | 1:N | `media_files.uploaded_by` → `users.id` | `ON DELETE CASCADE` |
| Place → Media File | 1:N (optional) | `media_files.place_id` → `places.id` | `ON DELETE SET NULL` |

---

## Indexes & Unique Constraints

| Table | Indexes / Unique Constraints |
| --- | --- |
| `users` | `email` (UNIQUE), `idx_users_role` (`role`) |
| `auth_tokens` | `token_hash` (UNIQUE), `idx_auth_tokens_user_id`, `idx_auth_tokens_expires_at` |
| `categories` | `name` (UNIQUE), `idx_categories_group_type` |
| `places` | `idx_places_category_id`, `idx_places_created_by`, `idx_places_name`, `idx_places_price_level`, `idx_places_country_or_cuisine` |
| `tags` | `name` (UNIQUE), `slug` (UNIQUE) |
| `place_tags` | Composite PK `(place_id, tag_id)`, `idx_place_tags_tag_id` |
| `ai_explanations` | `idx_ai_explanations_user_created` (`user_id, created_at`), `idx_ai_explanations_topic` |
| `chat_sessions` | `idx_chat_sessions_user_updated` (`user_id, updated_at`), `idx_chat_sessions_mode` |
| `chat_messages` | `idx_chat_messages_session_created` (`session_id, created_at`) |
| `bookmarks` | `uq_bookmarks_user_place` (UNIQUE `user_id, place_id`), `idx_bookmarks_user_id`, `idx_bookmarks_place_id` |
| `media_files` | `idx_media_files_uploaded_by`, `idx_media_files_place_id` |

---

## Seed Data Summary

### Seeded Categories (5)

| No. | Name | Group Type | Description |
| --- | --- | --- | --- |
| 1 | Budget Groceries | `GROCERY` | Affordable markets and shops for everyday food and household items. |
| 2 | Imported Groceries | `GROCERY` | Shops that sell imported ingredients and products from other countries. |
| 3 | Cultural Clothing (Buy) | `CLOTHING` | Places to buy traditional or cultural clothing. |
| 4 | Cultural Clothing (Rent) | `CLOTHING` | Places to rent traditional or cultural clothing for events. |
| 5 | Restaurants | `RESTAURANT` | Restaurants and food places, including cuisines from different countries. |

### Seeded Tags (10 — M:N with Places)

`halal`, `near-umy`, `budget-friendly`, `spicy`, `sweet`, `vegetarian-friendly`, `english-friendly`, `imported`, `traditional`, `student-favorite`

### Seeded Places (20)

4 curated Yogyakarta places per category (see `src/database/seeders/20261227010400-seed-places-and-tags.js`), linked to tags via `place_tags`.
