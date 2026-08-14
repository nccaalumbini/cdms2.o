# Security

## Current mitigations

- **SQL injection**: every query uses parameterized placeholders (`?`) via
  `mysql2`. A few repository methods (`member.repository.js`) build SQL
  fragments (`WHERE` clauses, `JOIN` clauses, `SET column = ?` lists) via
  string interpolation — verified that every one of those fragments is
  assembled exclusively from hardcoded, code-controlled string literals
  (never from `req.*` values), while all actual data always goes through
  `?` bindings. If you extend these methods, keep that invariant: fragments
  are code-controlled, values are always bound. Never let a raw request
  value reach the SQL string directly.
- **Mass assignment**: Zod schemas (`*.validation.js`) strip unknown keys by
  default; services additionally hand-pick named fields before passing them
  to a repository (see `member.service.js`). `repository.create(req.body)`
  style code does not exist anywhere in this codebase.
- **XSS**: React escapes all rendered content by default. No
  `dangerouslySetInnerHTML` anywhere in the codebase (verified by grep).
- **Prototype pollution**: no `Object.assign(target, req.body)` or spread of
  request data into internal objects anywhere (verified by grep).
- **Rate limiting**: 300 requests / 15 minutes on all of `/api/v1/*`; a
  separate, much tighter 10 requests / 15 minutes limiter on `POST
  /api/v1/imports` specifically, since a file upload is far more expensive
  (disk I/O, workbook parsing, up to ~2,000 DB writes) than a typical API
  call (`express-rate-limit`). Both are skipped under `NODE_ENV=test` only,
  so the automated suite isn't rate-limited against itself.
- **File upload (Excel import)**:
  - Extension (`.xlsx`) and declared MIME type checked at the `multer`
    layer; the actual byte content is then checked against the real
    ZIP/XLSX magic-byte signature (`upload.middleware.js#assertValidXlsxSignature`)
    — extension and MIME type are both attacker-controlled and prove
    nothing on their own.
  - 25MB size limit, 1-file limit, plus independent row (20,000) and column
    (200) limits enforced in `lib/workbook-parser.js` before any per-row
    processing runs, so a crafted workbook can't force unbounded memory/CPU
    use.
  - SHA-256 hash computed and stored (`import_batches.file_hash`) for
    integrity/audit; the uploaded buffer is written to a server-generated
    `randomUUID().xlsx` filename under `server/uploads/imports/` — never
    the original filename, never a path built from request input, and
    outside any directory the app serves statically (the app serves none).
  - Parsing uses `exceljs`, not the `xlsx` (SheetJS) npm package: `xlsx`'s
    published npm release carries an unpatched prototype-pollution and
    ReDoS advisory reachable via untrusted file parsing
    (GHSA-4r6h-8v6p-xvw6, GHSA-5pgg-2g8v-p4x9); `exceljs` has no equivalent
    open advisory. `npm audit` flags one moderate, non-exploitable-here
    transitive `uuid` issue in `exceljs` (only reachable via an API
    parameter this codebase never passes).
  - Formula cells are read via ExcelJS's evaluated `.result` only
    (`lib/normalize.js#cellToText`) — the formula text itself is never
    executed or interpreted, which also closes off spreadsheet
    formula-injection as an export concern for any future re-export of this
    data.
  - Multer errors (oversized file, wrong field, etc.) are mapped to a clean
    400 `VALIDATION_ERROR` by `error-handler.js`, never a raw multer message
    or a 500.
- **Security headers**: `helmet()` on every response.
- **CORS**: single explicit origin from `CORS_ORIGIN` env var, not a
  wildcard.
- **Request size limits**: 1 MB JSON body limit.
- **Error responses**: never leak stack traces or raw DB errors to the
  client. `errorHandler` middleware only includes a `debug` field when
  `NODE_ENV !== 'production'`.
- **Secrets**: `.env` files are gitignored (verified with `git check-ignore`
  during audit, not just assumed from the `.gitignore` file existing); no
  secrets found anywhere in tracked files.

## Known gaps (by design, at this phase — not oversights)

- **No authentication yet.** Explicitly out of scope until Phase 7 of the
  project plan. `req.context.user` is always `null` today; see
  `docs/architecture/overview.md` for how it's wired for later.
- **No RBAC yet.** Same phase as authentication.
- **Local dev DB user is `root`.** Fine for a single-developer local MySQL
  instance; before any shared or production environment, create a
  least-privilege application user (SELECT/INSERT/UPDATE/DELETE on the
  application schema only — no DDL, no grant options) and point
  `DB_USER`/`DB_PASSWORD` at it instead. Not done as part of this pass since
  it means creating and managing live database credentials, which is a
  deliberate action for you to take when you're ready to lock down an
  environment, not something to do silently during a remediation pass.
- **Process reliability**: `server.js` now handles `SIGTERM`/`SIGINT`
  (graceful shutdown), `uncaughtException`/`unhandledRejection` (log +
  exit rather than continue in a broken state), and the MySQL pool has an
  `error` listener so a dropped idle connection doesn't crash the process
  unhandled. Startup fails fast with a clear message if the database is
  unreachable, instead of silently listening on a port that will 500 every
  request.

## Threats explicitly checked for and not found

CSRF (N/A — no cookie-based auth yet), IDOR (member lookups use an
unguessable `public_id` UUID, not sequential integers), path traversal (no
filesystem path anywhere in the codebase, including the import upload path,
is built from request input — uploaded files are written under a
server-generated `randomUUID()` filename, never the client-supplied
`originalname`), `eval`/`Function()`/`child_process`/shell execution (none
found anywhere in the codebase, including the import parsing path — no
formula evaluation).
