# ODD — The Uncommon Department

ODD is an alternative lifestyle and culture storefront designed for nerds, geeks, creatives, collectors, and people who embrace the unconventional.

This project is a Shopify take-home assessment consisting of two main components:

1. **ODD Main Storefront** — a custom Shopify theme built with Liquid, CSS, and JavaScript.
2. **ODD Drop Manager** — an embedded Shopify application that helps merchants organize product drops, monitor inventory, and manage product launch activities.

## Project Structure

```text
shopify-takehome/
├── admin-app/              # Embedded Shopify application
├── ODD-Main Storefront/    # Custom Shopify theme
├── docs/
│   ├── APP_DECISIONS.md
│   ├── DATABASE_SCHEMA.md
│   └── SETUP.md
├── .gitignore
└── README.md
```

## Part 1: ODD Main Storefront

The storefront uses Shopify Liquid, CSS, and JavaScript to create a distinctive shopping experience.

### Visual Identity

- Brand: ODD — The Uncommon Department
- Direction: Alternative streetwear, underground art, geek culture, and editorial design.
- Display typeface: Archivo Black
- Body and interface typeface: Space Grotesk
- Default appearance: Dark theme, with an alternative light theme.

### Custom Sections

- Announcement bar
- Hero
- Introduction
- Categories
- Featured collection
- Editorial feature
- Oddity Machine
- New arrivals
- Newsletter

### Standout Feature: Oddity Machine

The Oddity Machine is an interactive product discovery experience that randomly selects products, encouraging visitors to explore items they might not otherwise discover.

## Part 2: ODD Drop Manager

ODD Drop Manager is an embedded Shopify application built with:

- React 19
- Vite
- Node.js
- Express
- MySQL
- Drizzle ORM
- Shopify embedded app authentication

### Main Capabilities

- Dashboard overview
- Product drop creation and management
- Shopify product catalog integration
- Product assignment to drops
- Featured product selection
- Inventory monitoring
- Activity history
- Scored recommendations
- Recommendation read and dismissal tracking

### Product Thinking

The application focuses on helping merchants prepare and manage product launches rather than simply providing basic product CRUD operations.

It organizes products into drops and provides operational visibility through inventory information, activity records, and recommendations.

## Database

The application uses MySQL with Drizzle ORM.

The database contains five main tables:

1. `stores`
2. `drops`
3. `drop_products`
4. `activity_logs`
5. `recommendations`

See [Database Schema](docs/DATABASE_SCHEMA.md) for details.

## Documentation

| Document | Description |
|---|---|
| [Setup Guide](docs/SETUP.md) | Installation and local development instructions |
| [App Decisions](docs/APP_DECISIONS.md) | Product concept, architecture, design decisions, and tradeoffs |
| [Database Schema](docs/DATABASE_SCHEMA.md) | Tables, relationships, and database structure |

## Getting Started

Refer to [docs/SETUP.md](docs/SETUP.md) for complete setup instructions.

## Development

The Shopify theme and embedded application are developed independently.

Theme development:

```powershell
shopify theme dev --store YOUR_STORE.myshopify.com
```

Embedded application development:

```powershell
shopify app dev
```

## Security

- Environment variables are stored in a local `.env` file.
- Secrets and credentials must never be committed to version control.
- Shopify access and refresh tokens are encrypted before database storage.
- Backend API requests are protected by Shopify session verification.
- Application data is scoped to the authenticated Shopify store.

## Project Status

This repository contains the custom Shopify storefront, embedded Shopify application, database schema, migrations, and project documentation for the take-home assessment.