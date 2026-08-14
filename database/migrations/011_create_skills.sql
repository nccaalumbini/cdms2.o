CREATE TABLE skill_categories (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name_ne VARCHAR(80) NOT NULL,
  name_en VARCHAR(80) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_skill_categories_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE skills (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  category_id SMALLINT UNSIGNED NULL,
  code VARCHAR(60) NOT NULL,
  name_ne VARCHAR(150) NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  description TEXT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_skills_code (code),
  KEY idx_skills_category_id (category_id),
  CONSTRAINT fk_skills_category FOREIGN KEY (category_id) REFERENCES skill_categories (id),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE member_skills (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  skill_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_member_skills (member_id, skill_id),
  KEY idx_member_skills_skill_id (skill_id),
  CONSTRAINT fk_member_skills_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_skills_skill FOREIGN KEY (skill_id) REFERENCES skills (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
