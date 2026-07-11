# API Reference

Base URL (local): `http://localhost:5000`

All request/response bodies are JSON. Timestamps are ISO 8601.

## Links

### `POST /api/links`
Create a short link.

**Body**
| Field | Type | Required | Notes |
|---|---|---|---|
| `originalUrl` | string | yes | Must be a valid `http(s)` URL |
| `title` | string | no | Max 200 chars |
| `customAlias` | string | no | 3-30 chars, `[a-zA-Z0-9_-]`, must be unique and not reserved |
| `expiresAt` | ISO date string | no | Must be in the future |

**201** → the created link object (see shape below).
**400** → validation errors. **409** → alias already taken.

### `GET /api/links?search=&status=&page=&limit=`
List non-deleted links.

- `search` — matches against title, URL, or short code (case-insensitive)
- `status` — `active` \| `disabled` \| `expired`
- `page` (default 1), `limit` (default 10, max 100)

**200** → `{ data: Link[], pagination: { page, limit, total, totalPages } }`

### `GET /api/links/stats`
Dashboard summary counts.

**200** → `{ totalLinks, activeLinks, expiredLinks, totalClicks }`

### `GET /api/links/:id`
Fetch a single link. **404** if not found or deleted.

### `PUT /api/links/:id`
Partially update `title`, `originalUrl`, `expiresAt`, or `isActive`.

### `PATCH /api/links/:id/toggle`
Flip `isActive`.

### `DELETE /api/links/:id`
Soft delete (sets `isDeleted: true`, `isActive: false`). **204** on success.

### `GET /api/links/:id/analytics`
**200** →
```json
{
  "link": { "...": "Link object" },
  "totalClicks": 42,
  "dailyClicks": [{ "date": "2026-07-01", "count": 5 }],
  "topReferrers": [{ "referrer": "google.com", "count": 12 }],
  "browsers": [{ "browser": "Chrome", "count": 30 }],
  "devices": [{ "device": "desktop", "count": 25 }],
  "countries": [{ "country": "India", "count": 10 }]
}
```

## Redirect

### `GET /:code`
Public redirect endpoint. Logs a click (async, non-blocking) and 302s to the
original URL.

- **302** → redirect
- **404** → unknown or deleted short code
- **410** → link is disabled or expired

## Link object shape

```json
{
  "id": "64f...",
  "title": "Summer sale",
  "originalUrl": "https://example.com/sale",
  "shortCode": "aZ3kq9x",
  "shortUrl": "http://localhost:5000/aZ3kq9x",
  "isCustomAlias": false,
  "isActive": true,
  "isExpired": false,
  "expiresAt": null,
  "clicks": 128,
  "createdAt": "2026-07-01T10:00:00.000Z",
  "updatedAt": "2026-07-10T09:00:00.000Z"
}
```

## Health

### `GET /health`
**200** → `{ status: "ok" }` — used for container health checks.
