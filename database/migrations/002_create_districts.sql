CREATE TABLE districts (
  id SMALLINT UNSIGNED PRIMARY KEY,
  province_id SMALLINT UNSIGNED NOT NULL,
  code VARCHAR(20) NOT NULL,
  name_ne VARCHAR(100) NULL,
  name_en VARCHAR(100) NOT NULL,
  display_name VARCHAR(150) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_districts_code (code),
  UNIQUE KEY uq_districts_name_en (name_en),
  UNIQUE KEY uq_districts_id_province (id, province_id),
  KEY idx_districts_province_id (province_id),
  CONSTRAINT fk_districts_province FOREIGN KEY (province_id) REFERENCES provinces (id),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
