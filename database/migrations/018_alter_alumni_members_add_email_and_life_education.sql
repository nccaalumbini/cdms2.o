ALTER TABLE alumni_members
  ADD COLUMN self_reported_email VARCHAR(255) NULL AFTER primary_email,
  ADD COLUMN life_status_id SMALLINT UNSIGNED NULL AFTER status_id,
  ADD COLUMN education_level_id SMALLINT UNSIGNED NULL AFTER life_status_id;

ALTER TABLE alumni_members
  ADD KEY idx_alumni_members_life_status_id (life_status_id),
  ADD KEY idx_alumni_members_education_level_id (education_level_id);

ALTER TABLE alumni_members
  ADD CONSTRAINT fk_alumni_members_life_status FOREIGN KEY (life_status_id) REFERENCES life_statuses (id),
  ADD CONSTRAINT fk_alumni_members_education_level FOREIGN KEY (education_level_id) REFERENCES education_levels (id);
