# Architecture Overview

## Layers

```
React (client/)
    │ HTTPS / REST, /api/v1
    ▼
Express app (server/src/app.js)
    │
    ├─ middleware: helmet, cors, compression, json body parsing,
    │              request-id, request-context, rate limiting
    │
    ▼
Controller  — HTTP concerns only (parse req, call service, format response)
    ▼
Service     — business rules, transaction boundaries
    ▼
Repository  — SQL only, no HTTP, no Express types
    ▼
MySQL (mysql2/promise pool, server/src/config/database.js)
```

Each backend feature lives in `server/src/modules/<name>/` as a set of
`*.controller.js` / `*.service.js` / `*.repository.js` / `*.routes.js` files,
plus `*.validation.js` (Zod schemas) and `*.mapper.js` (DB row ↔ API shape)
where needed. See `modules/members/` and `modules/geography/` for the
reference implementation of this pattern; every new module should follow it
exactly rather than introducing a new shape.

**Rule, verified by repo-wide grep, not just stated:** no SQL keyword
appears in any `*.controller.js`, and no `req`/`res` reference appears in
any `*.repository.js`.

## Why this split

- Controllers are disposable and HTTP-specific — swapping Express for
  something else only touches this layer.
- Services hold the actual business rules (duplicate-email checks,
  transaction wrapping) independent of how they're invoked.
- Repositories are the only place that knows SQL exists. This is what makes
  "no SQL in controllers" and "parameterized queries everywhere" enforceable
  by code review rather than by convention alone.

## Frontend

```
client/src/
  app/          entry composition: providers, routes
  layouts/      page chrome (nav + outlet)
  features/     one folder per domain area (members, dashboard, errors, ...)
  components/common/  cross-feature reusable pieces (DataTable, PageHeader, ...)
  services/api/ one file per backend module, thin axios wrappers
```

State: TanStack Query owns all server state (caching, refetch, loading/error
states). No global client-state library — there's nothing in this app yet
that isn't either server state or local component state.

## Response envelope

Every API response is one of:

```json
{ "success": true, "data": {}, "meta": {} }
{ "success": false, "error": { "code": "...", "message": "...", "details": [] } }
```

See `docs/api/conventions.md` for the full convention and current endpoint
list.

## Authentication-readiness (not implemented, but not blocked either)

There is no authentication yet. To avoid the common trap of writing code
that assumes `user = null` scattered across every handler, `server/src/
middleware/request-context.js` populates `req.context = { requestId, user:
null }` on every request. When auth ships, that middleware is the only place
that changes — `req.context.user` starts getting populated from a real
session/token instead of always being `null`. Controllers/services that
later need to check the current user read `req.context.user`, not
`req.headers.authorization` or similar ad hoc lookups.

## Member/Cadet Data Import

`server/src/modules/imports/` implements the Excel-based import pipeline:
upload → parse → normalize/resolve → stage for review → commit (per-row
transactions) or cancel. See `docs/architecture/import-lifecycle.md` for the
full lifecycle, the 52-column source mapping, and why the application's
domain model never adopts "tracer study" terminology even though that's
where the current source dataset happens to come from.

## What's deliberately not here yet

- RBAC — future roles are named in the project's planning doc
  (`NCCAA_Cadet_Management_System_Plan_and_Implementation.md` §44) but not
  implemented; the request-context pattern above is what makes adding them
  later a middleware change, not a rewrite.
- Promoting the import's free-text "Suggestions" column into a standing
  Feedback module — currently preserved as raw/provenance data only.
