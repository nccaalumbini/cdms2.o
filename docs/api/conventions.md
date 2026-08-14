# API Conventions

Base path: `/api/v1`. All routes below are relative to it.

## Response envelope

Success:

```json
{ "success": true, "data": {}, "meta": {} }
```

`meta` is omitted when there's nothing to put in it (e.g. a single-resource
`GET`); present with `{ page, pageSize, total, totalPages }` on list
endpoints.

Failure:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body.",
    "details": { "fieldErrors": { "fullName": ["Required"] } },
    "requestId": "req_..."
  }
}
```

`code` is one of `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`,
`BAD_REQUEST`, `INTERNAL_SERVER_ERROR` (`server/src/config/constants.js`).
`requestId` matches the `X-Request-Id` response header and server log line
for that request — use it when reporting a bug.

Every non-2xx response goes through the same central `errorHandler`
(`server/src/middleware/error-handler.js`); no route formats its own error
response.

## Current endpoints

All routes are `Auth: none` — reflects the current phase (no authentication
implemented) — see `docs/architecture/overview.md` for how these routes will
gain auth later without restructuring.

**Members**
| Method | Path | Notes |
|---|---|---|
| GET | `/members` | Paginated, `?page&pageSize&search&provinceId&districtId&localGovernmentId&statusId` |
| POST | `/members` | |
| GET | `/members/:publicId` | |
| PATCH | `/members/:publicId` | Partial update |
| DELETE | `/members/:publicId` | Soft delete (`deleted_at`), returns 204 |

**Member sub-resources** (all under `/members/:publicId/...`)
| Method | Path | Notes |
|---|---|---|
| GET/PUT | `ncc-profile` | 1:1, upsert |
| GET/PUT | `emergency-profile` | 1:1, upsert |
| GET/POST | `skills` | POST body `{skillId}`, 409 if already attached |
| DELETE | `skills/:skillId` | |
| GET/POST | `organizations` | POST body `{organizationId, role?, joinedDate?}` |
| DELETE | `organizations/:organizationId` | |
| GET/POST | `activities` | Full CRUD entity (title/date/location/description) |
| PATCH/DELETE | `activities/:activityId` | DELETE is soft delete |
| GET/POST | `activity-types` | Tag junction, distinct from `activities` above |
| DELETE | `activity-types/:activityTypeId` | |
| GET/POST | `addresses` | POST body `{addressType: PERMANENT\|TEMPORARY, provinceId?, districtId?, localGovernmentId?, wardId?, tole?, isCurrent?, validFrom?, validTo?}` |
| PATCH/DELETE | `addresses/:addressId` | Partial update / hard delete |
| GET | `profile-extras` | Read-only rollup: life status, education, NCCAA membership/affiliation, future plans, training impact, contact preferences |

**Catalogs / reference data**
| Method | Path | Notes |
|---|---|---|
| GET | `/ncc/batches` | |
| POST | `/ncc/batches` | |
| GET/POST | `/organizations` | Organization catalog (not member-scoped) |
| GET | `/genders`, `/member-statuses`, `/contact-methods` | |
| GET | `/ncc-divisions`, `/ncc-ranks`, `/ncc-training-schools` | |
| GET | `/skill-categories`, `/skills` | |
| GET | `/organization-types`, `/activity-types` | |
| GET | `/provinces`, `/provinces/:id/districts`, `/districts/:id/local-governments`, `/local-governments/:id/wards` | 404 on unknown parent |
| GET | `/life-statuses`, `/education-levels`, `/association-levels` | |
| GET | `/activity-barrier-reasons`, `/future-plan-options`, `/training-impact-options` | |

**Imports** (see `docs/architecture/import-lifecycle.md` for the full pipeline)
| Method | Path | Notes |
|---|---|---|
| POST | `/imports` | `multipart/form-data`, field `file`; `.xlsx` only, 25MB limit, rate-limited separately (10/15min) |
| GET | `/imports` | Paginated batch list |
| GET | `/imports/:publicId` | Batch status + counters |
| GET | `/imports/:publicId/preview` | Paginated rows, `?status&duplicateStatus` filters |
| GET | `/imports/:publicId/errors` | `ERROR` rows + `needs_review` field resolutions |
| POST | `/imports/:publicId/commit` | 409 unless batch is `READY_FOR_REVIEW` |
| POST | `/imports/:publicId/cancel` | 409 if already `COMPLETED` |

**Dashboard** (all SQL `GROUP BY` aggregation, never client-side)
| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard/overview` | Total members, breakdown by status |
| GET | `/dashboard/geography` | By province, top districts — **empty until a member-address endpoint exists** (see below) |
| GET | `/dashboard/ncc` | By batch, rank, division |
| GET | `/dashboard/demographics` | By gender, top skills |

**Health**: `GET /health`.

## Adding a new endpoint

Follow the existing `geography`/`members`/`reference-data` modules exactly:
one `server/src/modules/<name>/` folder with `*.routes.js` (thin, just
wires validators + controller methods), `*.controller.js` (HTTP only, no
SQL), `*.service.js` (business rules), `*.repository.js` (SQL only, no
`req`/`res`), `*.validation.js` (Zod schemas for body/query/params), and
`*.mapper.js` if the DB row shape needs to differ from the API shape. Wire
the router into `server/src/app.js`.

## Versioning

Everything lives under `/api/v1` today. A breaking change to an existing
endpoint's contract gets a new version prefix rather than mutating `v1` in
place — not yet needed, called out here so it doesn't get skipped later.
