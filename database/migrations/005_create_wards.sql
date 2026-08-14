CREATE TABLE wards (
  id INT UNSIGNED PRIMARY KEY,
  local_government_id INT UNSIGNED NOT NULL,
  ward_number SMALLINT UNSIGNED NOT NULL,
  name_ne VARCHAR(100) NULL,
  name_en VARCHAR(100) NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wards_lg_number (local_government_id, ward_number),
  UNIQUE KEY uq_wards_id_lg (id, local_government_id),
  KEY idx_wards_lg_id (local_government_id),
  CONSTRAINT fk_wards_local_government FOREIGN KEY (local_government_id) REFERENCES local_governments (id),
  CHECK (ward_number > 0),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
