CREATE TABLE activity_types (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(40) NOT NULL,
  name_ne VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_activity_types_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE member_activity_types (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  activity_type_id SMALLINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_member_activity_types (member_id, activity_type_id),
  KEY idx_member_activity_types_type_id (activity_type_id),
  CONSTRAINT fk_member_activity_types_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_activity_types_type FOREIGN KEY (activity_type_id) REFERENCES activity_types (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE social_activities (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  activity_type_id SMALLINT UNSIGNED NULL,
  organization_id INT UNSIGNED NULL,
  title VARCHAR(255) NULL,
  activity_date DATE NULL,
  activity_date_raw VARCHAR(150) NULL,
  location VARCHAR(255) NULL,
  description TEXT NULL,
  coordination_details TEXT NULL,
  effectiveness TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  KEY idx_social_activities_member_id (member_id),
  KEY idx_social_activities_activity_type_id (activity_type_id),
  KEY idx_social_activities_organization_id (organization_id),
  KEY idx_social_activities_activity_date (activity_date),
  CONSTRAINT fk_social_activities_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_social_activities_type FOREIGN KEY (activity_type_id) REFERENCES activity_types (id),
  CONSTRAINT fk_social_activities_org FOREIGN KEY (organization_id) REFERENCES organizations (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
