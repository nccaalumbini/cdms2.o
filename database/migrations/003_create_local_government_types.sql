CREATE TABLE local_government_types (
  id SMALLINT UNSIGNED PRIMARY KEY,
  code VARCHAR(30) NOT NULL,
  name_ne VARCHAR(60) NOT NULL,
  name_en VARCHAR(60) NOT NULL,
  category VARCHAR(10) NOT NULL,
  description TEXT NULL,
  UNIQUE KEY uq_lg_types_code (code),
  CHECK (category IN ('URBAN', 'RURAL'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
