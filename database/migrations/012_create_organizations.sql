CREATE TABLE organization_types (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name_ne VARCHAR(80) NOT NULL,
  name_en VARCHAR(80) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_organization_types_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE organizations (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  organization_type_id SMALLINT UNSIGNED NULL,
  name_ne VARCHAR(200) NULL,
  name_en VARCHAR(200) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_organizations_name_en (name_en),
  KEY idx_organizations_type_id (organization_type_id),
  CONSTRAINT fk_organizations_type FOREIGN KEY (organization_type_id) REFERENCES organization_types (id),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE member_organizations (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  organization_id INT UNSIGNED NOT NULL,
  role VARCHAR(100) NULL,
  joined_date DATE NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  remarks TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_member_organizations (member_id, organization_id),
  KEY idx_member_organizations_org_id (organization_id),
  CONSTRAINT fk_member_organizations_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_organizations_org FOREIGN KEY (organization_id) REFERENCES organizations (id),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
