# ODD — Application Decisions

## 1. Store Concept

**Brand:** ODD — The Uncommon Department

ODD is an alternative lifestyle and culture storefront for people who embrace individuality, creativity, and unconventional interests.

The target audience includes:

- Nerds and geeks
- Alternative fashion enthusiasts
- Gamers and collectors
- Independent artists and creatives
- People interested in niche merchandise and expressive products

The store concept brings together apparel, merchandise, collectibles, artwork, equipment, and other unusual finds.

### Brand Personality

- Unconventional
- Expressive
- Creative
- Experimental
- Playful
- Bold
- Slightly rebellious

### Visual Direction

The visual identity combines alternative streetwear, underground art magazines, contemporary editorial layouts, and geek and gaming culture.

The primary palette uses dark surfaces, off-white text, and a bright acid-green accent.

Typography:

- Archivo Black for expressive display headings.
- Space Grotesk for body text and interface elements.

The storefront also supports an alternative light appearance.

## 2. Storefront Product Decisions

The storefront was designed to make product discovery part of the shopping experience.

Instead of relying exclusively on conventional product grids, the homepage uses editorial content, category discovery, featured collections, and interactive elements.

### Oddity Machine

The Oddity Machine is the storefront's standout interactive feature.

It randomly selects a product and gives shoppers another way to discover items.

The interaction is intended to make browsing more playful and encourage exploration beyond conventional shopping paths.

## 3. Embedded App Concept

**Application:** ODD Drop Manager

ODD Drop Manager is a Shopify embedded application designed to help merchants organize and monitor product drops.

A product drop represents a group of products associated with a launch, release, or promotional event.

The application focuses on operational visibility and launch preparation.

### Core Features

- Dashboard overview
- Drop creation and editing
- Shopify product catalog integration
- Product assignment to drops
- Featured product selection
- Inventory monitoring
- Activity history
- Scored recommendations
- Recommendation read and dismissal tracking

### Product Thinking

Managing individual products is not always enough for merchants preparing coordinated product releases.

ODD Drop Manager organizes products into drops and provides additional context through inventory information, activity history, and recommendations.

This approach makes the application more focused on merchant decision-making than basic CRUD operations.

## 4. Technical Architecture

The application uses a separate frontend and backend.

### Frontend

- React 19
- Vite
- Shopify App Bridge

The frontend provides the embedded merchant interface and communicates with the backend through API requests.

### Backend

- Node.js
- Express
- Shopify session verification
- Shopify token exchange and refresh services

The backend handles application logic, database operations, Shopify API requests, and store-level data access.

### Database

- MySQL
- Drizzle ORM
- mysql2

Drizzle ORM provides the database schema and migration workflow.

### Shopify Integration

The application uses Shopify embedded app authentication.

The backend verifies Shopify session tokens and exchanges them for offline access tokens.

Access and refresh tokens are encrypted before being stored in the database.

The application requests the `read_products` scope to retrieve the merchant's Shopify product catalog.

## 5. Database Design Decisions

The database is divided into five main tables:

1. `stores`
2. `drops`
3. `drop_products`
4. `activity_logs`
5. `recommendations`

### Store Isolation

Application records are associated with a Shopify store through `store_id`.

This provides a foundation for supporting multiple merchant stores while keeping their application data separate.

### Drop Relationships

A drop belongs to a store.

Products are associated with drops through the `drop_products` table, allowing multiple products to belong to a drop.

### Activity Tracking

Activity records preserve a history of merchant actions and can optionally reference a related drop.

### Recommendations

Recommendations belong to a store and can optionally reference a drop.

They include a score, read status, and dismissal status to support recommendation management.

See `DATABASE_SCHEMA.md` for the complete database structure.

## 6. Security Decisions

- Shopify session tokens are verified by the backend.
- API routes use authenticated Shopify store context.
- Data access is scoped to the authenticated store.
- Shopify access and refresh tokens are encrypted before database storage.
- Token refresh is handled by a dedicated service.
- Sensitive environment variables are kept outside version control.

## 7. Architecture Tradeoffs

### Separate Frontend and Backend

Using Vite and React for the frontend with an Express backend provides a clear separation between presentation and application logic.

This makes the application easier to maintain and extend.

### MySQL and Drizzle ORM

MySQL provides relational data storage, while Drizzle ORM keeps schema definitions and migrations close to the application code.

### Recommendation Scoring

The recommendation system uses scores to help prioritize operational suggestions.

This provides a foundation for more advanced inventory and drop-readiness intelligence.

### Shopify Product Integration

Product information is retrieved from Shopify rather than requiring merchants to maintain a separate product catalog inside the application.

The application stores the product information needed for drop organization and management.

## 8. Future Improvements

Potential future enhancements include:

- More advanced drop-readiness scoring.
- Inventory forecasting and low-stock alerts.
- Scheduled product launch automation.
- Bulk product assignment.
- Advanced filtering and analytics.
- More detailed activity history.
- Additional recommendation rules.
- Improved production deployment and monitoring.
- Expanded Shopify API integrations.

These improvements would extend the application beyond its current drop management and operational visibility features.