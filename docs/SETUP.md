# ODD Project — Setup Guide

This guide explains how to configure and run the ODD Shopify storefront and ODD Drop Manager application locally.

## 1. Prerequisites

Install the following:

- Node.js and npm
- Git
- Shopify CLI
- MySQL Server
- A Shopify development store
- Shopify Dev Dashboard access

## 2. Clone the Repository

```powershell
git clone https://github.com/ianaquides04/shopify-takehome.git
cd shopify-takehome
```

## 3. Configure the MySQL Database

Create a MySQL database:

```sql
CREATE DATABASE shopify_takehome;
```

The application uses MySQL through the `mysql2` driver and Drizzle ORM.

## 4. Configure the Embedded Application

Navigate to the application directory:

```powershell
cd admin-app
```

Install dependencies:

```powershell
npm install
```

Create a `.env` file inside `admin-app`.

Configure the following variables:

```env
PORT=3001

DB_HOST=localhost
DB_PORT=3307
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=shopify_takehome

SHOPIFY_API_KEY=your_shopify_client_id
SHOPIFY_API_SECRET=your_shopify_client_secret

TOKEN_ENCRYPTION_KEY=your_32_byte_hex_encryption_key

VITE_SHOPIFY_API_KEY=your_shopify_client_id
VITE_API_URL=
```

Use the actual MySQL port configured on your machine. The example uses port `3307`, matching the local database connection configuration used during development.

The Drizzle configuration has a different default port, so explicitly setting `DB_PORT` ensures both configurations use the same database port.

### Shopify Credentials

Obtain the Shopify app credentials from the Shopify Dev Dashboard.

- `SHOPIFY_API_KEY`: Shopify app Client ID.
- `SHOPIFY_API_SECRET`: Shopify app Client Secret.
- `VITE_SHOPIFY_API_KEY`: Client ID exposed to the frontend for Shopify App Bridge.

Generate a separate encryption key for storing Shopify tokens securely:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use the generated value for `TOKEN_ENCRYPTION_KEY`.

Do not commit `.env` or share its secret values.

## 5. Configure Shopify CLI

The application uses Shopify CLI configuration files:

- `shopify.app.toml`
- `shopify.web.toml`
- `server/shopify.web.toml`

The app configuration declares the required `read_products` access scope.

Link the local application to the Shopify Dev Dashboard app if it has not already been linked:

```powershell
shopify app config link
```

During development, Shopify CLI manages the application URLs and development tunnel.

## 6. Run Database Migrations

From the `admin-app` directory:

```powershell
npm run db:migrate
```

This applies the Drizzle migrations in the `drizzle` directory.

To generate new migrations after schema changes:

```powershell
npm run db:generate
```

## 7. Seed the Database

Run:

```powershell
npm run db:seed
```

This inserts development data for testing the dashboard and its management features.

Only use seed data in an appropriate development environment.

## 8. Run the Embedded Shopify Application

From the `admin-app` directory:

```powershell
shopify app dev
```

Shopify CLI starts the configured frontend and backend processes and establishes the development tunnel.

Keep the terminal open while testing the application.

The frontend uses Vite, while the backend uses Node.js and Express.

## 9. Run the Shopify Theme

Open a separate PowerShell terminal.

Navigate to the theme directory:

```powershell
cd "C:\path\to\shopify-takehome\ODD-Main Storefront"
```

Start theme development:

```powershell
shopify theme dev --store YOUR_STORE.myshopify.com
```

Replace the store domain with your Shopify development store domain.

The Shopify CLI provides a local preview URL. Keep the terminal running to enable theme hot reloading.

## 10. Available Application Commands

Run these commands inside `admin-app`:

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite frontend |
| `npm run server` | Starts the Express backend |
| `npm run build` | Builds the frontend for production |
| `npm run preview` | Previews the production frontend build |
| `npm run lint` | Runs ESLint |
| `npm run db:generate` | Generates Drizzle migrations |
| `npm run db:migrate` | Applies database migrations |
| `npm run db:seed` | Seeds development data |

For normal Shopify embedded app development, use `shopify app dev` to coordinate the configured frontend and backend processes.

## 11. Final Verification

Before submitting or deploying:

1. Confirm the MySQL database is running.
2. Confirm the `.env` file contains valid local configuration.
3. Run database migrations.
4. Start the embedded app using Shopify CLI.
5. Open the app from Shopify Admin.
6. Verify that Shopify products load.
7. Test creating and editing drops.
8. Test product assignment and removal.
9. Verify activity history and recommendations.
10. Run the frontend build and lint checks.
11. Preview the storefront and test its main pages and interactions.

```powershell
npm run lint
npm run build
```

## Security Notes

- Never commit `.env`.
- Never expose Shopify API secrets or database credentials.
- Use HTTPS and appropriate secure configuration in production.
- Keep Shopify access tokens encrypted at rest.
- Configure production application URLs and redirect URLs before deployment.
- Review Shopify API scopes and request only the permissions required by the application.