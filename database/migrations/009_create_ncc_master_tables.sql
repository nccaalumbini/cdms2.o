CREATE TABLE ncc_divisions (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL,
  name_ne VARCHAR(60) NOT NULL,
  name_en VARCHAR(60) NOT NULL,
  description TEXT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_ncc_divisions_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ncc_ranks (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL,
  name_ne VARCHAR(60) NOT NULL,
  name_en VARCHAR(60) NOT NULL,
  rank_order SMALLINT UNSIGNED NOT NULL,
  description TEXT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_ncc_ranks_code (code),
  UNIQUE KEY uq_ncc_ranks_order (rank_order),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ncc_training_schools (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL,
  name_ne VARCHAR(150) NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  district_id SMALLINT UNSIGNED NULL,
  local_government_id INT UNSIGNED NULL,
  address VARCHAR(255) NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_ncc_training_schools_code (code),
  KEY idx_ncc_training_schools_district (district_id),
  CONSTRAINT fk_ncc_training_schools_district FOREIGN KEY (district_id) REFERENCES districts (id),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ncc_batches (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL,
  name VARCHAR(50) NOT NULL,
  batch_number SMALLINT UNSIGNED NULL,
  ncc_division_id SMALLINT UNSIGNED NULL,
  description TEXT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_ncc_batches_code (code),
  KEY idx_ncc_batches_division (ncc_division_id),
  CONSTRAINT fk_ncc_batches_division FOREIGN KEY (ncc_division_id) REFERENCES ncc_divisions (id),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
