# Signal — Campaign Link Dashboard

An internal URL shortener for marketing campaigns: create short links with
optional custom aliases and expiry dates, track clicks in real time, and
drill into per-link analytics (referrers, browsers, devices, countries).

- `backend/` — Express + MongoDB API
- `frontend/` — React (Vite) + Tailwind dashboard
- `docs/` — assessment documentation (approach, architecture, trade-offs,
  AI usage) and `docs/api.md` (API reference)

## Quick start with Docker Compose

Requires Docker and Docker Compose.

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017 (persisted in a named volume)

## Running locally without Docker

### Backend

```bash
cd backend
npm install
cp .env.example .env   # edit MONGO_URI if not using a local default Mongo
npm run dev             # starts on http://localhost:5000
```

Requires a MongoDB instance reachable at `MONGO_URI` (defaults to
`mongodb://127.0.0.1:27017/urlshortener`).

### Frontend

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL, defaults to http://localhost:5000
npm run dev              # starts on http://localhost:5173
```

## Running tests

### Backend

```bash
cd backend
npm run test:unit    # pure logic, no database needed
npm test              # full suite incl. integration tests (needs internet
                       # access on first run to fetch a mongod binary via
                       # mongodb-memory-server)
```

### Frontend

```bash
cd frontend
npm test
```

## Building for production

```bash
cd frontend && npm run build   # outputs frontend/dist
cd backend && npm start         # NODE_ENV=production node server.js
```

## Environment variables

**backend/.env**
| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/urlshortener` | Mongo connection string |
| `BASE_URL` | `http://localhost:5000` | Used to build full short URLs in API responses |

**frontend/.env**
| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000` | Backend API base URL |

## Documentation

- [`docs/approach.md`](docs/approach.md) — problem understanding, plan, task breakdown
- [`docs/architecture.md`](docs/architecture.md) — structure, data flow, design rationale
- [`docs/tradeoffs.md`](docs/tradeoffs.md) — trade-offs, limitations, next steps
- [`docs/prompts.md`](docs/prompts.md) — AI usage, mistakes caught and fixed
- [`docs/api.md`](docs/api.md) — full API reference
