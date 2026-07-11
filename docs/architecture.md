# Architecture

## Project structure

```
url-shortener/
├── backend/
│   ├── server.js                 # entrypoint: loads env, connects DB, listens
│   ├── src/
│   │   ├── app.js                # express app assembly (no listen) — importable by tests
│   │   ├── config/db.js          # mongoose connection
│   │   ├── models/
│   │   │   ├── Link.js           # link document + isUsable()/isExpired()
│   │   │   └── Click.js          # one doc per redirect visit
│   │   ├── controllers/
│   │   │   ├── links.controller.js
│   │   │   └── redirect.controller.js
│   │   ├── routes/
│   │   │   ├── links.routes.js   # /api/links/*
│   │   │   └── redirect.routes.js# /:code
│   │   ├── middleware/
│   │   │   ├── validate.js       # request body validation
│   │   │   └── errorHandler.js   # centralized error + 404 handling
│   │   └── utils/
│   │       ├── shortCode.js      # nanoid generation + collision retry + reserved words
│   │       └── requestMeta.js    # UA parsing, referrer, mock geo-IP
│   └── tests/
│       ├── unit/                 # no DB required
│       └── links.test.js, redirect.test.js   # integration, mongodb-memory-server
├── frontend/
│   └── src/
│       ├── api/client.js         # axios wrapper + error extraction
│       ├── components/           # StatCard, StatusBadge, LinksTable, Create/EditLinkModal
│       ├── pages/                # Dashboard, Analytics
│       └── App.jsx, main.jsx
├── docker-compose.yml
└── docs/
```

## Data flow

**Creating a link:** `Dashboard` → `POST /api/links` → `validateCreateLink`
→ controller generates a unique short code (or validates the custom alias
isn't taken/reserved) → `Link.create()` → response shaped by
`toPublicLink()` (adds the full `shortUrl`, computed `isExpired`).

**Redirect + analytics:** `GET /:code` → look up the link → check
`isActive` / `isDeleted` / `expiresAt` → issue the `302` immediately →
*after* responding, fire-and-forget an `$inc` on `clicks` and a `Click`
insert with parsed UA/referrer/mock-country. The redirect never waits on
the analytics write.

**Analytics page:** `GET /api/links/:id/analytics` runs five Mongo
aggregation pipelines in parallel (`Promise.all`) over the `Click`
collection — daily counts, top referrers, browsers, devices, countries —
and returns them alongside the link's running `clicks` counter (the cheap,
always-consistent total; the aggregations are for breakdowns).

## Why token-based short codes over sequential IDs

Short codes are generated with `nanoid` from a 57-character alphabet with
visually ambiguous characters (`0/O`, `1/l/I`) removed, at length 7
(~3×10^12 possible codes). This avoids leaking link creation order/volume
the way a sequential ID would, and avoids a global counter as a write
bottleneck. Collisions are checked against the DB and retried up to 5
times — at this keyspace size that retry loop is a formality, not a real
bottleneck.

## Why soft delete lives on the same document

`isDeleted` and `isActive` are both booleans on `Link` rather than a
separate "deleted links" collection. The redirect and list queries already
filter on `isDeleted: false`; adding one more boolean to that filter was
simpler than a migration step, and it keeps click history (`Click` docs)
intact and queryable even after a link is "deleted" — useful for audit or
undo, though undo isn't exposed in the UI yet (see `tradeoffs.md`).

## Frontend

React (Vite) + Tailwind, React Router for the two routes (`/` dashboard,
`/links/:id` analytics), Recharts for the click time-series line chart. No
global state library — each page owns its own fetch/loading state locally
via hooks, which is proportionate to an app with two screens and no
cross-page shared state.
