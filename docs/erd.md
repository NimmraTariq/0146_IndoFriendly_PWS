# IndoFriendly Entity Relationship Diagram (ERD)

> **Source:** `INDOFRIENDLY-SRS-v0.2` — Figure B-4 (p. 31) and Sections 6.1–6.3 (pp. 19–22)  
> **Database:** MySQL (`utf8mb4`), accessed via PDO prepared statements (no local Room database on Android)

```mermaid
erDiagram
    USERS ||--o{ AUTH_TOKENS : "has sessions"
    USERS ||--o{ AI_EXPLANATIONS : "asks"
    USERS ||--o{ PLACES : "created by"
    CATEGORIES ||--o{ PLACES : "classifies"

    USERS {
        int id PK "INT UNSIGNED AUTO_INCREMENT, NOT NULL"
        varchar name "VARCHAR(100), NOT NULL"
        varchar email UK "VARCHAR(191), UNIQUE, NOT NULL"
        varchar password_hash "VARCHAR(255), NOT NULL (bcrypt)"
        enum role "ENUM('ADMIN','STUDENT'), DEFAULT 'STUDENT', NOT NULL"
        varchar home_country "VARCHAR(80), NULL (required for STUDENT)"
        datetime created_at "DATETIME, NOT NULL"
        datetime updated_at "DATETIME, NOT NULL"
    }

    AUTH_TOKENS {
        int id PK "INT UNSIGNED AUTO_INCREMENT, NOT NULL"
        int user_id FK "INT UNSIGNED, NOT NULL, ON DELETE CASCADE"
        char token_hash UK "CHAR(64), UNIQUE, NOT NULL (SHA-256)"
        datetime expires_at "DATETIME, NOT NULL (7 days)"
        datetime revoked_at "DATETIME, NULL"
        datetime created_at "DATETIME, NOT NULL"
    }

    CATEGORIES {
        int id PK "INT UNSIGNED AUTO_INCREMENT, NOT NULL"
        varchar name UK "VARCHAR(100), UNIQUE, NOT NULL"
        enum group_type "ENUM('GROCERY','CLOTHING','RESTAURANT'), NOT NULL"
        varchar description "VARCHAR(255), NOT NULL"
        timestamp created_at "TIMESTAMP, NOT NULL"
    }

    PLACES {
        int id PK "INT UNSIGNED AUTO_INCREMENT, NOT NULL"
        int category_id FK "INT UNSIGNED, NOT NULL, ON DELETE RESTRICT"
        int created_by FK "INT UNSIGNED, NOT NULL, ON DELETE RESTRICT"
        varchar name "VARCHAR(150), NOT NULL"
        varchar address "VARCHAR(255), NOT NULL"
        varchar area "VARCHAR(100), NOT NULL"
        text description "TEXT, NOT NULL"
        enum price_level "ENUM('BUDGET','MODERATE','PREMIUM'), NOT NULL"
        varchar country_or_cuisine "VARCHAR(80), NULL"
        varchar taste_tag "VARCHAR(50), NULL"
        varchar opening_hours "VARCHAR(100), NULL"
        varchar contact_info "VARCHAR(100), NULL"
        datetime created_at "DATETIME, NOT NULL"
        datetime updated_at "DATETIME, NOT NULL"
    }

    AI_EXPLANATIONS {
        int id PK "INT UNSIGNED AUTO_INCREMENT, NOT NULL"
        int user_id FK "INT UNSIGNED, NOT NULL, ON DELETE CASCADE"
        enum topic "ENUM('TRANSLATION','CULTURE'), NOT NULL"
        varchar question "VARCHAR(500), NOT NULL"
        text answer "TEXT, NOT NULL"
        varchar personal_note "VARCHAR(500), NULL"
        datetime created_at "DATETIME, NOT NULL"
        datetime updated_at "DATETIME, NOT NULL"
    }
```

> **Note:** `categories.place_count` is a **calculated** field returned by `GET /api/v1/categories` (count of places per category computed at request time) and is **not** stored as a database column.

---

## Foreign Key & Delete Rules (Section 6.3)

| Relationship | Foreign Key | Delete Rule |
| --- | --- | --- |
| Category → Place | `places.category_id` → `categories.id` | `ON DELETE RESTRICT` |
| Admin (User) → Place | `places.created_by` → `users.id` | `ON DELETE RESTRICT` |
| User → AI Explanation | `ai_explanations.user_id` → `users.id` | `ON DELETE CASCADE` |
| User → Auth Token | `auth_tokens.user_id` → `users.id` | `ON DELETE CASCADE` |

Places and AI explanations are **deleted permanently** (hard delete — no soft delete).

---

## Indexes & Unique Constraints (Section 6.3)

| Table | Indexed Columns / Constraints |
| --- | --- |
| `users` | `email` (UNIQUE), `role` |
| `auth_tokens` | `user_id` (FK), `token_hash` (UNIQUE), `expires_at` |
| `categories` | `name` (UNIQUE) |
| `places` | `category_id` (FK), `created_by` (FK), `name`, `price_level`, `country_or_cuisine` |
| `ai_explanations` | `(user_id, created_at)` (composite; `user_id` FK), `topic` |

---

## Seeded Categories (Section 6.2)

The database seed script inserts the following 5 categories (no category create/edit/delete UI or API exists in v0.2), along with the initial `ADMIN` account and ~20 Yogyakarta places:

| No. | Name | Group Type | Description |
| --- | --- | --- | --- |
| 1 | Budget Groceries | `GROCERY` | Affordable markets and shops for everyday food and household items. |
| 2 | Imported Groceries | `GROCERY` | Shops that sell imported ingredients and products from other countries. |
| 3 | Cultural Clothing (Buy) | `CLOTHING` | Places to buy traditional or cultural clothing. |
| 4 | Cultural Clothing (Rent) | `CLOTHING` | Places to rent traditional or cultural clothing for events. |
| 5 | Restaurants | `RESTAURANT` | Restaurants and food places, including cuisines from different countries. |
