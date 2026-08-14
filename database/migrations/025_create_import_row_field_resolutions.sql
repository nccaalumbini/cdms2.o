CREATE TABLE import_row_field_resolutions (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  import_row_id BIGINT UNSIGNED NOT NULL,
  field_name VARCHAR(100) NOT NULL,
  raw_value TEXT NULL,
  normalized_value TEXT NULL,
  resolved_table VARCHAR(60) NULL,
  resolved_id BIGINT UNSIGNED NULL,
  resolution_method VARCHAR(30) NOT NULL,
  confidence VARCHAR(10) NOT NULL,
  needs_review TINYINT(1) NOT NULL DEFAULT 0,
  reviewed_by VARCHAR(100) NULL,
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_import_row_field_resolutions_row_id (import_row_id),
  KEY idx_import_row_field_resolutions_needs_review (needs_review),
  KEY idx_import_row_field_resolutions_field_name (field_name),
  CONSTRAINT fk_import_row_field_resolutions_row FOREIGN KEY (import_row_id) REFERENCES import_rows (id) ON DELETE CASCADE,
  CHECK (resolution_method IN (
    'DIRECT_MATCH', 'ALIAS_MATCH', 'NORMALIZED_MATCH', 'LOCAL_LEVEL_MATCH',
    'ADDRESS_MATCH', 'FUZZY_SUGGESTION', 'AMBIGUOUS', 'INVALID', 'UNRESOLVED'
  )),
  CHECK (confidence IN ('HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
