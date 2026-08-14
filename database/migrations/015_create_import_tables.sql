CREATE TABLE import_batches (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  public_id CHAR(36) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  stored_file_name VARCHAR(255) NOT NULL,
  file_hash CHAR(64) NOT NULL,
  source_type VARCHAR(30) NOT NULL DEFAULT 'EXCEL',
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  total_rows INT UNSIGNED NOT NULL DEFAULT 0,
  valid_rows INT UNSIGNED NOT NULL DEFAULT 0,
  warning_rows INT UNSIGNED NOT NULL DEFAULT 0,
  error_rows INT UNSIGNED NOT NULL DEFAULT 0,
  created_by VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  UNIQUE KEY uq_import_batches_public_id (public_id),
  KEY idx_import_batches_status (status),
  CHECK (status IN ('PENDING', 'VALIDATING', 'VALIDATED', 'COMMITTING', 'COMPLETED', 'FAILED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE import_rows (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  import_batch_id BIGINT UNSIGNED NOT NULL,
  row_no INT UNSIGNED NOT NULL,
  raw_data JSON NOT NULL,
  normalized_data JSON NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  error_message TEXT NULL,
  mapped_member_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_import_rows_batch_row (import_batch_id, row_no),
  KEY idx_import_rows_status (status),
  KEY idx_import_rows_mapped_member_id (mapped_member_id),
  CONSTRAINT fk_import_rows_batch FOREIGN KEY (import_batch_id) REFERENCES import_batches (id) ON DELETE CASCADE,
  CONSTRAINT fk_import_rows_member FOREIGN KEY (mapped_member_id) REFERENCES alumni_members (id),
  CHECK (status IN ('PENDING', 'VALID', 'WARNING', 'ERROR', 'IMPORTED', 'SKIPPED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE import_errors (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  import_row_id BIGINT UNSIGNED NOT NULL,
  field_name VARCHAR(100) NULL,
  error_code VARCHAR(60) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(10) NOT NULL DEFAULT 'ERROR',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_import_errors_row_id (import_row_id),
  CONSTRAINT fk_import_errors_row FOREIGN KEY (import_row_id) REFERENCES import_rows (id) ON DELETE CASCADE,
  CHECK (severity IN ('ERROR', 'WARNING'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE data_correction_logs (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  entity_table VARCHAR(100) NOT NULL,
  entity_id BIGINT UNSIGNED NOT NULL,
  column_name VARCHAR(100) NOT NULL,
  old_value TEXT NULL,
  new_value TEXT NULL,
  reason TEXT NULL,
  corrected_by VARCHAR(100) NULL,
  corrected_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_data_correction_logs_entity (entity_table, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
