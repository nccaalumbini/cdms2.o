CREATE TABLE activity_barrier_reasons (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name_ne VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_activity_barrier_reasons_code (code),
  CHECK (status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE member_activity_barriers (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT UNSIGNED NOT NULL,
  activity_barrier_reason_id SMALLINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_member_activity_barriers (member_id, activity_barrier_reason_id),
  KEY idx_member_activity_barriers_reason_id (activity_barrier_reason_id),
  CONSTRAINT fk_member_activity_barriers_member FOREIGN KEY (member_id) REFERENCES alumni_members (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_activity_barriers_reason FOREIGN KEY (activity_barrier_reason_id) REFERENCES activity_barrier_reasons (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
