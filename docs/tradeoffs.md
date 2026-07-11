# Trade-offs

## Redirect vs. analytics write ordering

The redirect response is sent before the click-count increment and the
`Click` document are written. This keeps redirect latency low and
independent of Mongo write latency, but it means a click is not guaranteed
to be recorded if the process crashes in the tiny window between the
redirect and the write. For an internal marketing-analytics tool (not a
billing-grade metering system), this is an acceptable trade — accuracy
would need to be within a few clicks under normal operation, and exact
click accounting isn't a stated requirement. If it needed to be exact, the
write would need to happen before the redirect (adding latency), or clicks
would need to go through a durable queue.

## Mock geo-IP instead of a real provider

Country resolution is a deterministic hash of the IP rather than a call to
a real geo-IP service. The technical requirement explicitly allows "any
free API or mock implementation," and a real provider needs a network
call and often an API key that isn't guaranteed to be available in every
environment this runs in. `resolveCountry()` in `requestMeta.js` is the
single place to swap in MaxMind/ipapi/etc. — nothing else in the codebase
needs to change.

## Aggregation pipelines vs. pre-aggregated counters

Analytics breakdowns (referrers, browsers, devices, countries, daily
clicks) are computed on read via Mongo aggregation over raw `Click` docs,
rather than maintained as running counters on write. This is simpler and
correct-by-construction (no risk of counters drifting from the underlying
data), and is fast enough at the click volumes this tool is designed for
(a single internal marketing team, not public-internet scale). At much
higher volume, pre-aggregated daily/hourly rollups (updated on write, or
via a scheduled job) would be the next step to avoid scanning the full
`Click` history per analytics view.

## No authentication

The spec's technical requirements for this assignment don't call for user
accounts or auth, so none is implemented — anyone with dashboard access can
manage all links. This is a known limitation, not an oversight: adding
JWT-based auth with per-user link ownership is a bounded, well-understood
addition (an `owner` field on `Link`, an `auth` middleware, a login screen)
but was left out to stay inside the assignment's actual scope.

## Testing: integration tests need real network access

Integration tests use `mongodb-memory-server`, which downloads a real
`mongod` binary on first run. In the sandboxed environment used to build
this project, outbound access to `fastdl.mongodb.org` was blocked by
network policy, so those tests could not be executed here — they were
written and reviewed carefully, and unit tests covering the same logic in
isolation (validation, short-code collision handling, request metadata
parsing) were run and pass. Run `npm test` in `backend/` on a machine with
normal internet access (or in CI) to execute the full integration suite;
`npm run test:unit` runs the subset that doesn't need a database at all.

## What I'd do with more time

- Real auth + per-user/team link ownership
- Bulk actions (bulk disable/delete/export from the links table)
- Rate limiting keyed per-IP *and* per-link on the redirect path, to blunt
  click-fraud/bot inflation of analytics
- Pre-aggregated rollups for analytics at scale
- A `docs/api.md` OpenAPI/Swagger spec instead of hand-written markdown
