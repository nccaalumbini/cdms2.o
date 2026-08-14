# Cadet & Alumni Data Import

This is the **Member/Cadet Data Import** subsystem: a general-purpose way to
bring Excel-sourced member data into the application's domain tables. It is
not a "Tracer Study" feature and the application does not use that term
anywhere in its domain model, UI copy, or API — see "Source workbook
treatment" below for why that distinction matters and is enforced.

## Source workbook treatment

The current source dataset is `NATIONAL CADET CORPS ALUMNI ASSOCIATION NEPAL
(TRACER STUDY-2082).xlsx`, collected via a Google Forms tracer-study
questionnaire. That is **provenance only** — where this batch of data
happened to come from — not something the application is modeled around.
Concretely:

- The importer opens the workbook **read-only** (`ExcelJS.Workbook#xlsx.readFile`
  against a server-stored copy). Nothing in the import pipeline ever calls a
  write/save method on the source file, and the original filename is
  preserved purely as `import_batches.file_name` metadata, never used to
  construct a filesystem path.
- No table, column, module, or UI string is named `tracer`, `tracer_study`,
  `survey`, `survey_response`, `questionnaire`, `response`, or `respondent`.
  Every workbook column maps to a real Cadet/Alumni domain concept (life
  status, education, NCC profile, addresses, skills, ...) or is explicitly
  marked provenance-only.
- `server/src/modules/imports/config/field-mappings.js` is the **single**
  place Excel column numbers or header text appear. Parsers, resolvers, and
  the commit pipeline all read this config; no controller or service
  hardcodes a column index.

## Pipeline

```
Upload (.xlsx)
  → extension / MIME / ZIP-signature validation (upload.middleware.js)
  → SHA-256 hash + server-generated filename, stored outside any served
    directory (lib/file-storage.js)
  → import_batches row created (status UPLOADED)
  → parseWorkbook() reads the stored copy read-only (lib/workbook-parser.js)
  → per row: processRow() normalizes + resolves every one of the 52 columns
    (lib/row-processor.js, using lib/resolvers.js + lib/reference-cache.js)
  → DuplicateDetector classifies the row against existing members and
    earlier rows in the same batch (lib/duplicate-detector.js)
  → import_rows + import_row_field_resolutions written, one row-processing
    transaction at a time
  → batch reaches READY_FOR_REVIEW (or ERROR if parsing itself failed)
  → user reviews via GET .../preview and .../errors
  → POST .../commit: per-row transactions create/update domain records
    (lib/commit-row.js)
  → batch reaches COMPLETED
```

`POST /api/v1/imports/:publicId/cancel` moves a batch to `CANCELLED` at any
point before `COMPLETED` and blocks further commit attempts.

## 52-column mapping

See `field-mappings.js` for the authoritative, column-by-column mapping.
Summary of the domain targets:

| Columns | Domain target |
|---|---|
| 2 | `alumni_members.full_name` |
| 3 | `genders` (closed catalog; unmapped values like the source's stray `"Option 8"` become `NULL` + an `INVALID` resolution, never guessed) |
| 4/51, 5/10, 8/13 | `addresses` (PERMANENT / TEMPORARY): province, district, tole |
| 6/7, 11/12 | `addresses.local_government_id` / `ward_id` — **always** `UNRESOLVED`/`NEEDS_REVIEW` (see "Geography blocker") |
| 14 | `alumni_members.primary_phone` (always parsed as a string — an Excel numeric cell would silently drop a leading zero otherwise) |
| 15 | `alumni_members.self_reported_email` |
| 47 | `alumni_members.primary_email` (canonical) |
| 16–22 | `ncc_profiles`: service number, batch (+ `batch_raw`), division, training year (+ raw), training school, passed-out location, rank |
| 23 | `life_statuses` |
| 24 | `education_levels` |
| 26/27 | `alumni_association_memberships`: membership status, affiliation level |
| 30, 49 | `organizations` + `member_organizations` (free-text name and/or a fixed known-organization checklist) |
| 31/32 | `skills` + `member_skills` (checkbox bundle; see "Checkbox parsing" below) |
| 35 | `activity_barrier_reasons` + `member_activity_barriers` |
| 36 | existing `activity_types` + `member_activity_types` |
| 38–42 | `social_activities` |
| 43 | `emergency_profiles.is_available` |
| 44 | existing `contact_methods` + `member_contact_preferences` |
| 45 | `future_plan_options` + `member_future_plans` |
| 48 | `training_impact_options` + `member_training_impacts` |
| 46 | **raw/provenance only** — see "Suggestions" below |
| 1, 9, 25, 28, 29, 33, 34, 37 | provenance-only or confirmed-empty artifact columns — never silently dropped, always represented in `raw_data` and, where non-empty, an `import_row_field_resolutions` row |

### Checkbox parsing — never naive comma-split

Google Forms serializes a multi-select checkbox group by joining the
selected option labels with `", "`, **in the form's fixed definition order**,
regardless of selection order. Several option labels themselves contain
commas (e.g. the skills column's `"Acting, Drama, Street Show, Dance,
Singing"` is one option, and `"आई.टी., प्रोग्रामिङ, कोडिङ्, वेब डिजाईन"` is
another). Naively splitting on every comma would shred these into
nonsensical fragments.

`matchOrderedOptions()` (`field-mappings.js`) instead does a greedy,
left-to-right match against the catalog **in its known form order**: at each
position it tries the next known option phrase (including its full internal
commas) before treating any comma as a separator. This was verified against
every actual multi-select combination present in the 2,064-row source
workbook — the reconstructed per-option counts match the raw combination
counts exactly. Any leftover text that doesn't match a known option is kept
(never dropped) and flagged `UNRESOLVED` / `LOW` confidence for review.

### Email strategy

Two email columns are treated as genuinely different signals, never merged:

- Column 47 (`Email Address`, Google's auto-captured submitter account
  email) → `alumni_members.primary_email` — the canonical email, unique per
  member.
- Column 15 (`E-Mail`, typed by hand) → `alumni_members.self_reported_email`
  — preserved as typed. In the real workbook, 436 of 2,011 non-blank rows
  have a typed email that differs from the auto-captured one; both are kept,
  neither overwrites the other. Lowercasing is used only for
  duplicate-matching comparisons, never to mutate the stored value.

### Suggestions strategy

Column 46 ("Suggestions") is preserved in `import_rows.raw_data` and gets an
explicit `import_row_field_resolutions` entry (`field_name: "suggestions"`)
so it's visible during review — but it does **not** get a permanent column
on `alumni_members`, and this phase does not create a `suggestions` or
`feedback` domain table. That's a deliberate deferral: the data isn't lost,
it's just not promoted into a standing domain concept until a real Feedback
module is designed around it.

### Local government / ward resolution

`local_governments` (753 rows) and `wards` (6,743 rows) are fully seeded —
see `docs/database/schema.md` ("Geography data status") for provenance.
`lib/resolvers.js#resolveLocalGovernment` resolves a raw local-level name
**scoped to the row's already-resolved district** (local government names
repeat across districts — e.g. many districts have a municipality literally
named after the district town — so an unscoped match would be ambiguous):
exact name match, then case-insensitive, then a Nepali-name match, in that
order. `resolveWard` then resolves the raw ward number **scoped to the
resolved local government** (`local_governments.(id, district_id)` and
`wards.(id, local_government_id)` composite FKs already enforce this
parent-child consistency at the database layer — see
`docs/database/schema.md`). A local-level value that doesn't resolve within
its district falls back to a national name search only as a `LOW`-confidence
`FUZZY_SUGGESTION` when there's no district to scope by, otherwise
`UNRESOLVED` — never silently guessed.

Province and district resolve against the existing 7-province / 77-district
tables (district `name_ne` is currently `NULL` for all districts per the
existing schema docs, so Devanagari-script district names in the source —
e.g. `बाँके`, `धादिङ` — currently fail to resolve for that reason
specifically; English names resolve directly).

### Duplicate detection hierarchy

Implemented in `lib/duplicate-detector.js`, checked in this order, and never
falling back to name-alone matching:

1. **STRONG** — `primary_email` exact match, `primary_phone` exact match
2. **MEDIUM** — `ncc_profiles.service_number` exact match, normalized
   `(full_name, batch_id, training_school_id)` triple match
3. Name alone is **never** checked — intentionally, per the approved design,
   to avoid false-positive identity merges.

A match against an **already-committed DB member** → `UPDATE_EXISTING`. A
match against **another row already seen earlier in the same batch** →
`EXACT_DUPLICATE` (STRONG tier) or `POSSIBLE_DUPLICATE` (MEDIUM tier). No
tier ever silently merges — duplicate and possible-duplicate rows are always
visible in `/preview` before commit, and are **not** committed by the
default commit pass (see below).

### Per-row transaction strategy

`import.service.js#commitBatch` iterates staged rows and wraps each row's
domain writes (`lib/commit-row.js`) in its own `withTransaction(...)` call.
A failure on row *N* rolls back only row *N*'s partial writes (no orphaned
`alumni_members` row, no half-written `ncc_profiles`) and is recorded as
`import_rows.status = ERROR` with the failure message; rows *1..N-1* and
*N+1..last* are unaffected. There is deliberately no single all-2,064-rows
transaction — verified in `server/tests/imports.test.js` ("a row missing the
required full name is classified INVALID and never committed").

`EXACT_DUPLICATE`, `POSSIBLE_DUPLICATE`, and `INVALID` rows are skipped by
commit entirely (counted in `skipped_rows` / `duplicate_rows`), not
force-committed — resolving them is a human review action, not something
this pass automates.

## Review / commit workflow (API)

| Method | Path | Purpose |
|---|---|---|
| POST | `/imports` | Upload (`multipart/form-data`, field `file`), parses + stages, returns the batch |
| GET | `/imports` | Paginated batch list |
| GET | `/imports/:publicId` | Batch status + row-outcome counters |
| GET | `/imports/:publicId/preview` | Paginated row list, filterable by `status` / `duplicateStatus` |
| GET | `/imports/:publicId/errors` | `ERROR`-status rows + all `needs_review` field resolutions |
| POST | `/imports/:publicId/commit` | Only valid from `READY_FOR_REVIEW`; writes domain records, batch → `COMPLETED` |
| POST | `/imports/:publicId/cancel` | Valid any time before `COMPLETED`; batch → `CANCELLED`, blocks further commit |

See `docs/api/conventions.md` for the full endpoint list including the new
reference-data and address endpoints, and `docs/security/overview.md` for
the upload security controls.
