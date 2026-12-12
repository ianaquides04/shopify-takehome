# ODD Drop Manager — Database Schema

## 1. Overview

ODD Drop Manager uses MySQL as its relational database, with Drizzle ORM for schema definition, queries, and migrations.

The database contains five main tables:

| Table | Purpose |
|---|---|
| `stores` | Stores Shopify store information and encrypted authentication tokens. |
| `drops` | Stores product drop details and schedules. |
| `drop_products` | Associates Shopify products with product drops. |
| `activity_logs` | Records merchant activity and related events. |
| `recommendations` | Stores operational recommendations and their status. |

## 2. Entity Relationships

The database follows these relationships:

```text
stores
  |
  | 1-to-many
  |
  +---------- drops
  |             |
  |             | 1-to-many
  |             |
  |             +---------- drop_products
  |
  +---------- activity_logs
  |
  +---------- recommendations
```

Additional relationships:

- A drop belongs to one store.
- A drop can contain multiple products.
- A drop product record belongs to one drop.
- An activity log belongs to one store and can optionally reference a drop.
- A recommendation belongs to one store and can optionally reference a drop.

## 3. Table Definitions

### 3.1 stores

Stores Shopify store information and authentication credentials.

| Column | Type | Constraints / Description |
|---|---|---|
| `id` | INT | Primary key, auto-increment |
| `shop_domain` | VARCHAR(255) | Required, unique |
| `access_token` | TEXT | Encrypted Shopify access token |
| `refresh_token` | TEXT | Encrypted Shopify refresh token |
| `access_token_expires_at` | TIMESTAMP | Access token expiration |
| `refresh_token_expires_at` | TIMESTAMP | Refresh token expiration |
| `created_at` | TIMESTAMP | Required, defaults to current timestamp |
| `updated_at` | TIMESTAMP | Required, defaults to current timestamp and updates automatically |

**Design notes:**

- `shop_domain` uniquely identifies a Shopify store.
- Access and refresh tokens are encrypted before database storage.
- Token expiration timestamps support token lifecycle management.

### 3.2 drops

Stores product drop information.

| Column | Type | Constraints / Description |
|---|---|---|
| `id` | INT | Primary key, auto-increment |
| `store_id` | INT | Required, foreign key referencing `stores.id` |
| `name` | VARCHAR(255) | Required |
| `description` | TEXT | Optional |
| `status` | ENUM | `draft`, `scheduled`, `active`, `completed`; defaults to `draft` |
| `start_at` | TIMESTAMP | Optional scheduled start |
| `end_at` | TIMESTAMP | Optional scheduled end |
| `created_at` | TIMESTAMP | Required, defaults to current timestamp |
| `updated_at` | TIMESTAMP | Required, defaults to current timestamp and updates automatically |

**Design notes:**

- Every drop belongs to a Shopify store.
- The status field represents the drop lifecycle.
- Start and end timestamps support scheduled product releases.
- An index on `store_id` supports store-specific queries.

### 3.3 drop_products

Associates Shopify products with drops.

| Column | Type | Constraints / Description |
|---|---|---|
| `id` | INT | Primary key, auto-increment |
| `drop_id` | INT | Required, foreign key referencing `drops.id` |
| `shopify_product_id` | VARCHAR(255) | Required |
| `product_title` | VARCHAR(255) | Required |
| `product_handle` | VARCHAR(255) | Optional |
| `price` | DECIMAL(10,2) | Optional |
| `inventory_quantity` | INT | Required, defaults to `0` |
| `is_featured` | BOOLEAN | Required, defaults to `false` |
| `created_at` | TIMESTAMP | Required, defaults to current timestamp |

**Design notes:**

- Shopify product IDs identify products from the merchant's Shopify catalog.
- Product title, handle, price, and inventory quantity are stored for drop management.
- `is_featured` identifies a highlighted product within a drop.
- A composite unique index on `drop_id` and `shopify_product_id` prevents the same Shopify product from being assigned more than once to the same drop.
- An index on `drop_id` supports product lookup by drop.

### 3.4 activity_logs

Records merchant activity and application events.

| Column | Type | Constraints / Description |
|---|---|---|
| `id` | INT | Primary key, auto-increment |
| `store_id` | INT | Required, foreign key referencing `stores.id` |
| `drop_id` | INT | Optional foreign key referencing `drops.id` |
| `action` | VARCHAR(100) | Required |
| `description` | TEXT | Required |
| `created_at` | TIMESTAMP | Required, defaults to current timestamp |

**Design notes:**

- Each activity record belongs to a store.
- The optional `drop_id` associates an event with a particular drop.
- When a referenced drop is deleted, `drop_id` is set to `NULL`, preserving the activity record.
- An index on `store_id` supports store-specific activity history.

### 3.5 recommendations

Stores operational recommendations for merchants.

| Column | Type | Constraints / Description |
|---|---|---|
| `id` | INT | Primary key, auto-increment |
| `store_id` | INT | Required, foreign key referencing `stores.id` |
| `drop_id` | INT | Optional foreign key referencing `drops.id` |
| `recommendation_type` | VARCHAR(100) | Required |
| `message` | TEXT | Required |
| `score` | INT | Required, defaults to `0` |
| `is_read` | BOOLEAN | Required, defaults to `false` |
| `is_dismissed` | BOOLEAN | Required, defaults to `false` |
| `created_at` | TIMESTAMP | Required, defaults to current timestamp |

**Design notes:**

- Recommendations belong to a store and can optionally reference a drop.
- `recommendation_type` identifies the category of recommendation.
- `score` supports prioritization and ranking.
- `is_read` tracks whether a recommendation has been viewed.
- `is_dismissed` tracks whether a recommendation has been dismissed.
- When a referenced drop is deleted, `drop_id` is set to `NULL`.

## 4. Foreign Key and Deletion Rules

| Relationship | Deletion behavior |
|---|---|
| `stores` → `drops` | Cascade delete |
| `drops` → `drop_products` | Cascade delete |
| `stores` → `activity_logs` | Cascade delete |
| `drops` → `activity_logs` | Set `drop_id` to NULL |
| `stores` → `recommendations` | Cascade delete |
| `drops` → `recommendations` | Set `drop_id` to NULL |

These rules help maintain referential integrity.

Deleting a store removes its associated application records. Deleting a drop removes its assigned product records, while activity and recommendation records referencing that drop can remain without a drop association.

## 5. Indexes and Constraints

The schema defines the following indexes and uniqueness constraints:

| Index / Constraint | Table | Purpose |
|---|---|---|
| Unique `shop_domain` | `stores` | Prevent duplicate store records |
| `drops_store_id_idx` | `drops` | Improve store-specific drop queries |
| `drop_products_drop_id_idx` | `drop_products` | Improve product lookup by drop |
| `drop_products_unique_idx` | `drop_products` | Prevent duplicate product assignments within a drop |
| `activity_logs_store_id_idx` | `activity_logs` | Improve store-specific activity queries |
| `recommendations_store_id_idx` | `recommendations` | Improve store-specific recommendation queries |

## 6. Store-Level Data Isolation

Application data is scoped using the authenticated Shopify store.

The backend verifies the Shopify session, resolves the corresponding store record, and attaches the store context to the request.

Protected routes use the resolved store ID when accessing drops, products, activity logs, and recommendations.

This prevents one merchant's application data from being accessed through another merchant's authenticated store context.

## 7. Migrations and Seeding

Database schema changes are managed through Drizzle Kit.

Migration files are stored in:

```text
admin-app/
└── drizzle/
```

Available commands:

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
```

The seed script inserts development records for testing the dashboard, drops, product assignments, activity history, and recommendations.

## 8. Future Database Improvements

Potential improvements include:

- Adding more detailed product inventory snapshots.
- Recording recommendation resolution history.
- Adding merchant-level user and permission management.
- Improving recommendation auditability.
- Adding additional indexes as query requirements grow.
- Supporting more detailed drop performance analytics.