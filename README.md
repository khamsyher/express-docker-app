# Express Docker API

A production-ready Node.js + Express REST API with PostgreSQL, Redis, and Docker.

## Stack

| Layer      | Technology          |
|------------|---------------------|
| Runtime    | Node.js 20 (Alpine) |
| Framework  | Express 4           |
| Database   | PostgreSQL 16       |
| Cache      | Redis 7             |
| Auth       | JWT + bcrypt        |
| Container  | Docker + Compose    |

---

## Quick Start

### 1. Clone & configure

```bash
cp .env.example .env
# Edit .env if needed
```

### 2. Run with Docker (Production)

```bash
docker compose up --build
```

### 3. Run with Docker (Development — hot reload)

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

### 4. Run locally (no Docker)

```bash
npm install
# Make sure PostgreSQL is running locally, then:
npm run dev
```

---

## Services & Ports

| Service    | URL                         | Notes              |
|------------|-----------------------------|--------------------|
| API        | http://localhost:3000       | Express app        |
| Adminer    | http://localhost:8080       | DB GUI             |
| PostgreSQL | localhost:5432              | appuser / appdb    |
| Redis      | localhost:6379              |                    |

---

## API Reference

### Health

```
GET /health
```

### Auth

```
POST /api/auth/register    { name, email, password }
POST /api/auth/login       { email, password }
GET  /api/auth/me          Authorization: Bearer <token>
```

### Products (public read, admin write)

```
GET    /api/products              ?page=1&limit=10&search=
GET    /api/products/:id
POST   /api/products              [admin] { name, description, price, stock }
PUT    /api/products/:id          [admin]
DELETE /api/products/:id          [admin]
```

---

## Example Requests

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"secret123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"secret123"}'

# Get products
curl http://localhost:3000/api/products

# Search products
curl "http://localhost:3000/api/products?search=laptop&page=1&limit=5"
```

---

## Project Structure

```
express-docker-app/
├── src/
│   ├── config/
│   │   ├── db.js          # PostgreSQL pool
│   │   └── init.sql       # DB schema + seed data
│   ├── controllers/
│   │   ├── authController.js
│   │   └── productController.js
│   ├── middleware/
│   │   └── auth.js        # JWT authenticate + authorize
│   ├── routes/
│   │   ├── auth.js
│   │   └── products.js
│   └── index.js           # App entry point
├── Dockerfile
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
└── package.json
```

---

## Useful Docker Commands

```bash
# View logs
docker compose logs -f api

# Restart only the API
docker compose restart api

# Access PostgreSQL shell
docker exec -it express_postgres psql -U appuser -d appdb

# Tear down + remove volumes
docker compose down -v
```
