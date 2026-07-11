# AI-Assisted Development

**Tool used:** Claude (Anthropic), used conversationally to design, write,
and test this project end-to-end, with a human reviewing and directing at
each stage rather than accepting a single generated dump.

## How the work was actually driven

This wasn't "generate the whole app in one prompt." The flow was:

1. Inspect the existing repo first, before writing anything, to see what
   was actually there rather than assuming.
2. Decide scope with the requester up front (full rebuild vs. partial) —
   asked rather than guessed, since "upgrade the entire application" is
   genuinely ambiguous between "polish what exists" and "build the full
   Assignment 7 spec."
3. Build backend model → utils → middleware → controllers → routes → app
   wiring, in that order, so each layer could be reasoned about against a
   stable layer beneath it.
4. Write tests immediately after each backend module, and actually run
   them, rather than writing tests speculatively at the end.
5. Only then build the frontend against the now-verified API contract.
6. Docker Compose and docs last, once the two services had a proven local
   dev flow to describe accurately.

## Mistakes found and corrected

**1. Non-existent / incompatible dependency versions in the inherited repo.**
The original `package.json` pinned `express@5.2.1` (not a real published
version), `mongoose@9.x` (mongoose is at major version 8), and
`nanoid@5.x`. nanoid 5+ ships ESM-only and breaks under `require()`, which
is what the original `routes/url.js` used — so the app as committed
couldn't actually boot. Fixed by pinning to real, current, CJS-compatible
versions (`express@^4.19.2`, `mongoose@^8.6.0`, `nanoid@^3.3.7`) and
verifying `npm install` + a real server boot.

**2. Unguarded `new URL()` on the referrer header.** First draft of
`parseRequestMeta()` did `referrerHeader ? new URL(referrerHeader).hostname
: "Direct"`. `Referer` headers aren't guaranteed to be well-formed —
`new URL()` throws on a malformed value, which would have crashed every
redirect for a subset of real traffic. Caught this on review (not from a
test failure — reasoning about what an attacker or a weird client could
send), wrapped it in try/catch, and then wrote
`falls back to Direct for a malformed referer header instead of throwing`
as a regression test so it can't silently regress.

**3. `mongodb-memory-server` needs real network access to fetch a `mongod`
binary on first run.** This surfaced only when the integration test suite
was actually executed — it hung, then failed with a `403` from
`fastdl.mongodb.org`, which the sandbox's network policy doesn't allow.
Rather than leaving the integration suite unverified and silently hoping
it works, the response was to (a) confirm the failure mode explicitly
instead of assuming, (b) split out a `tests/unit/` suite covering the same
core logic (validation, short-code collision retries, request metadata
parsing) using mocks instead of a real DB, run and pass those in the
sandbox, and (c) document the network constraint plainly in
`tradeoffs.md` rather than claiming the full suite was verified when it
wasn't. This is called out here explicitly because presenting untested
code as tested would be the actual mistake — the network limitation itself
isn't a bug in the code.

## Where AI output was accepted vs. changed

- Accepted largely as-is: Tailwind config/tokens, the CRUD controller
  shape, the Recharts wiring — these matched intent on the first pass and
  didn't need correction.
- Changed: the three items above, plus tightening validation (rejecting
  reserved aliases like `admin`/`api`, rejecting past-dated `expiresAt`)
  that a first pass didn't include and was added after re-reading the
  assignment's constraints section against the implementation.
