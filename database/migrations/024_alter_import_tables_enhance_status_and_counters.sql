-- import_batches: add file/row-outcome counters and expand the batch lifecycle status set.
-- import_batches is empty at the time this migration is written (verified against the
-- dev database), so the status CHECK is redefined rather than unioned with the old set.
ALTER TABLE import_batches
  ADD COLUMN file_size_bytes INT UNSIGNED NULL AFTER file_hash,
  ADD COLUMN inserted_rows INT UNSIGNED NOT NULL DEFAULT 0 AFTER error_rows,
  ADD COLUMN updated_rows INT UNSIGNED NOT NULL DEFAULT 0 AFTER inserted_rows,
  ADD COLUMN skipped_rows INT UNSIGNED NOT NULL DEFAULT 0 AFTER updated_rows,
  ADD COLUMN duplicate_rows INT UNSIGNED NOT NULL DEFAULT 0 AFTER skipped_rows;

ALTER TABLE import_batches
  ALTER COLUMN status SET DEFAULT 'UPLOADED';

-- Constraint name confirmed live via information_schema.CHECK_CONSTRAINTS before writing this migration.
ALTER TABLE import_batches
  DROP CHECK import_batches_chk_1;

ALTER TABLE import_batches
  ADD CONSTRAINT import_batches_chk_1
  CHECK (status IN ('UPLOADED', 'PARSING', 'VALIDATING', 'READY_FOR_REVIEW', 'COMMITTING', 'COMPLETED', 'CANCELLED', 'ERROR'));

-- import_rows: expand status to cover review/duplicate staging outcomes, additive to the
-- existing PENDING/VALID/WARNING/ERROR/IMPORTED/SKIPPED set.
ALTER TABLE import_rows
  ADD COLUMN duplicate_status VARCHAR(30) NULL AFTER status;

ALTER TABLE import_rows
  DROP CHECK import_rows_chk_1;

ALTER TABLE import_rows
  ADD CONSTRAINT import_rows_chk_1
  CHECK (status IN ('PENDING', 'VALID', 'WARNING', 'ERROR', 'IMPORTED', 'SKIPPED', 'NEEDS_REVIEW', 'DUPLICATE'));

ALTER TABLE import_rows
  ADD CONSTRAINT chk_import_rows_duplicate_status
  CHECK (duplicate_status IS NULL OR duplicate_status IN ('EXACT_DUPLICATE', 'POSSIBLE_DUPLICATE', 'NEW', 'UPDATE_EXISTING', 'INVALID'));

ALTER TABLE import_rows
  ADD KEY idx_import_rows_duplicate_status (duplicate_status);
