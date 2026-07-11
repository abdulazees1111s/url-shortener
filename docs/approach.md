# Approach

## Understanding the problem

Assignment 7 asks for a full internal URL-shortening platform for marketing
campaigns: create/manage short links (with optional custom alias and
expiry), a dashboard with summary stats, a searchable/paginated links table,
enable/disable and soft-delete, and per-link click analytics (time series,
referrers, browser/device/country breakdown), plus a public redirect
endpoint that records each visit.

The repository I inherited (`abdulazees1111s/url-shortener`) had a minimal
Express + Mongoose backend: a single `POST /shorten` and a redirect route,
flat file layout, no tests, no docs, no frontend, no Docker, and a couple of
dependency versions that don't actually resolve (`express@5.2.1`,
`mongoose@9.x`, `nanoid@5` used with `require()` — nanoid 5+ is ESM-only and
breaks under CommonJS). This was a from-scratch rebuild rather than an
incremental patch.

## Plan

1. **Backend first, layered properly.** `config / models / controllers /
   routes / middleware / utils`, so business logic isn't wedged into route
   handlers.
2. **Model the real business rules as data, not scattered `if`s** —
   `isActive`, `isDeleted` (soft delete), `expiresAt` all live on the `Link`
   document, with `isUsable()` / `isExpired()` helpers so "is this link
   servable" is answered in one place.
3. **Separate the "did it work" analytics event from the redirect.** A click
   log (`Click` model) is written asynchronously after the redirect is
   issued, so a slow analytics write never adds latency to the thing the
   end user is waiting on.
4. **Tests before wiring up the UI**, so the API contract was stable before
   the frontend was built against it.
5. **Frontend as a thin client** over that API — dashboard, links table,
   create/edit modals, per-link analytics page with charts.
6. **Docker Compose last**, once both services had working local dev flows,
   so the compose file just codifies what was already proven to work.

## Task breakdown

- [x] Backend data models (`Link`, `Click`) with soft delete + expiry
- [x] Short code generation (collision-checked, ambiguous-character-free
      alphabet) + custom alias validation/reservation
- [x] CRUD + search/pagination/status-filter API
- [x] Redirect endpoint with 404/410 semantics and async click logging
- [x] Request metadata parsing (UA → browser/OS/device, referrer, mocked
      geo-IP)
- [x] Validation middleware + centralized error handling + rate limiting
- [x] Unit tests (validation, short code generation, request parsing) and
      integration tests (full CRUD + redirect + analytics aggregation)
- [x] React dashboard: stats cards, search/filter, table with row actions
      (copy/edit/disable/delete/view analytics), create/edit modals
- [x] Analytics page: click time series + referrer/browser/device/country
      breakdowns
- [x] Docker Compose for Mongo + backend + frontend (nginx)
- [x] `docs/` (this set of files) + `docs/api.md`

## Assumptions

- No auth was in the spec's technical requirements for this assignment, so
  the app is single-tenant (no per-user link ownership). Noted as a
  limitation in `tradeoffs.md`.
- "Country" resolution uses a deterministic mock (no paid geo-IP API key
  assumed available) — swappable behind one function.
- A soft-deleted link is fully hidden from the dashboard and from the
  redirect endpoint (404), matching "soft delete only" in the constraints
  without also implying deleted links stay clickable.
