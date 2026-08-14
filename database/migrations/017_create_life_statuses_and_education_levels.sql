CREATE TABLE life_statuses (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name_ne VARCHAR(80) NOT NULL,
  name_en VARCHAR(80) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_life_statuses_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE education_levels (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name_ne VARCHAR(80) NOT NULL,
  name_en VARCHAR(80) NOT NULL,
  level_order SMALLINT UNSIGNED NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_education_levels_code (code),
  UNIQUE KEY uq_education_levels_order (level_order),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
