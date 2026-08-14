# Migrations

Forward-only. There is no `migrate:down` — writing and testing safe rollback
SQL for every migration doubles the maintenance burden for a project this
size, and a broken/never-exercised `down` path is worse than none (it was
present earlier as a stub pointing at an unimplemented command and has been
removed rather than left misleading). To undo a change, write a new forward
migration that reverses it.

## Running

```
npm run migrate         # apply all pending migrations, in filename order
npm run migrate:status  # show which migrations are applied vs. pending
```

Applied migrations are tracked in the `schema_migrations` table (filename +
timestamp). A migration only runs once.

## Non-atomic DDL — read before touching a migration file

MySQL does not support transactional DDL: each `CREATE TABLE` (or other DDL
statement) commits immediately and independently, regardless of what
`multipleStatements` or a driver transaction wrapper implies. `migrate.js`
splits every migration file into its individual statements and executes them
one at a time specifically so that if statement 3 of 5 fails, you get told
exactly that — including a reminder that statements 1-2 already landed in the
database and were **not** rolled back.

If a migration fails partway:

1. Read the error — it names the exact statement number and file.
2. Manually inspect the database (`SHOW TABLES`, `DESCRIBE <table>`) to see
   what actually got created before the failure.
3. Manually drop whatever was partially created (or fix it to match intent).
4. Fix the migration file.
5. Re-run `npm run migrate`.

This happened once already during initial development: migration `015` used
`row_number` as a column name, which is a reserved word in MySQL 8 (window
function), and failed after `import_batches` had already been created. The
table had to be dropped by hand before re-running. The column was renamed to
`row_no`.

## Conventions

- One numbered file per logical group of tables: `NNN_description.sql`.
- `ENGINE=InnoDB`, `CHARSET=utf8mb4`, `COLLATE=utf8mb4_unicode_ci` on every
  table, no exceptions.
- Foreign keys are explicit and named (`fk_<table>_<reference>`); composite
  foreign keys enforce the geography hierarchy (province→district→local
  government→ward) rather than relying on application code alone.
- `CHECK` constraints are used for controlled string enums (MySQL 8.0.16+
  enforces these; this project targets 8.x, confirmed against a live 9.6
  instance).
