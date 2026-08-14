CREATE TABLE association_levels (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(40) NOT NULL,
  name_ne VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_association_levels_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE alumni_association_memberships (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  association_level_id SMALLINT UNSIGNED NULL,
  membership_status VARCHAR(20) NOT NULL,
  joined_date DATE NULL,
  remarks TEXT NULL,
  source_import_row_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_alumni_association_memberships_member (member_id),
  KEY idx_alumni_association_memberships_level_id (association_level_id),
  KEY idx_alumni_association_memberships_source_row (source_import_row_id),
  CONSTRAINT fk_alumni_assoc_memberships_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_alumni_assoc_memberships_level FOREIGN KEY (association_level_id) REFERENCES association_levels (id),
  CONSTRAINT fk_alumni_assoc_memberships_import_row FOREIGN KEY (source_import_row_id) REFERENCES import_rows (id),
  CHECK (membership_status IN ('MEMBER', 'NOT_MEMBER', 'CONSIDERING', 'FORMER'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
