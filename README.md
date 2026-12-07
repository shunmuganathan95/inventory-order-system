# Inventory and Order Management System

A portfolio application for tracking products, stock, and customer orders. The backend is an Express API written in TypeScript. The frontend is a React application written in TypeScript. Both use a local PostgreSQL database. Docker is not required.

This repository is being built in milestones. Milestone 1 is in place: project structure, the relational schema, migrations, seed data, centralized error handling, and a system-status page.

## Prerequisites

- Node.js 24 and npm
- PostgreSQL 18 running locally

On this machine the server service is `postgresql-x64-18`. `psql` is installed but not on `PATH`:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" --version
```

The API connects through the `pg` driver, so you do not need `psql` on `PATH` to run the project.

## Project layout

```text
backend/     Express API, SQL migrations, seed data, Jest tests
frontend/    React status console
```

The database tables are `users`, `categories`, `products`, `inventory`, `stock_movements`, `orders`, and `order_items`. Stock cannot go below zero, product SKUs are unique, and order line totals are checked in the database. A `low_stock_products` view joins products, categories, and inventory.

## Backend setup

```powershell
cd C:\Users\heart\Projects\inventory-order-system\backend
Copy-Item .env.example .env
```

Edit `backend/.env` and replace `YOUR_PASSWORD` with the password for the PostgreSQL `postgres` user. Also replace `JWT_SECRET` with a long random string.

```powershell
npm install
npm run db:setup
npm run dev
```

`db:setup` creates `inventory_orders` and `inventory_orders_test`, applies migrations to both, and seeds the development database.

The API listens on `http://localhost:4000`.

- `GET /api/health` returns `{ "status": "ok", "database": "up" }` when PostgreSQL is reachable.

Development seed accounts, available after `npm run db:setup`:

| Email | Password | Role |
| --- | --- | --- |
| admin@inventory.local | ChangeMe-Admin-123 | admin |
| staff@inventory.local | ChangeMe-Staff-123 | staff |

Login is not implemented yet. These accounts are stored with bcrypt hashes for the authentication milestone.

## Frontend setup

Open a second terminal:

```powershell
cd C:\Users\heart\Projects\inventory-order-system\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The page calls `/api/health` through the Vite dev proxy.

## Tests and builds

```powershell
cd C:\Users\heart\Projects\inventory-order-system\backend
npm run lint
npm test
npm run build
```

```powershell
cd C:\Users\heart\Projects\inventory-order-system\frontend
npm run lint
npm run build
```

Integration tests use `inventory_orders_test`, not the development database.

## Next milestones

1. Authentication and role-based authorization
2. Product management
3. Inventory and stock movements
4. Customer orders
5. Operations dashboards
6. Remaining automated tests, GitHub Actions, and deployment notes
