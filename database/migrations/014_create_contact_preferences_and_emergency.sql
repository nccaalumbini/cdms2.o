CREATE TABLE member_contact_preferences (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  contact_method_id SMALLINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_member_contact_preferences (member_id, contact_method_id),
  KEY idx_member_contact_preferences_method_id (contact_method_id),
  CONSTRAINT fk_member_contact_preferences_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_contact_preferences_method FOREIGN KEY (contact_method_id) REFERENCES contact_methods (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE emergency_profiles (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 0,
  contact_method_id SMALLINT UNSIGNED NULL,
  notes TEXT NULL,
  last_verified_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_emergency_profiles_member (member_id),
  KEY idx_emergency_profiles_contact_method_id (contact_method_id),
  CONSTRAINT fk_emergency_profiles_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_emergency_profiles_contact_method FOREIGN KEY (contact_method_id) REFERENCES contact_methods (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
