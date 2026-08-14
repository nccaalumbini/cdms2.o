import { randomUUID } from 'node:crypto';

const DEFAULT_MEMBER_STATUS_ID = 1; // ACTIVE, seeded in member_statuses (see member.service.js)

async function findOrCreateOrganization(connection, { nameNe, nameEn }) {
  const name = nameEn ?? nameNe;
  if (!name) return null;
  const [existing] = await connection.query('SELECT id FROM organizations WHERE name_en = ?', [name]);
  if (existing[0]) return existing[0].id;
  const [result] = await connection.query('INSERT INTO organizations (name_ne, name_en) VALUES (?, ?)', [
    nameNe ?? name,
    name,
  ]);
  return result.insertId;
}

async function upsertAddress(connection, memberId, addressType, address) {
  if (!address.provinceId && !address.districtId && !address.tole) return;
  const [existing] = await connection.query(
    'SELECT id FROM addresses WHERE member_id = ? AND address_type = ? AND is_current = 1',
    [memberId, addressType]
  );
  // Composite FKs require district_id whenever local_government_id is set, and
  // local_government_id whenever ward_id is set — always true here because the
  // resolvers only ever resolve a local government scoped to its parent district,
  // and a ward scoped to its parent local government (lib/resolvers.js).
  const params = [
    address.provinceId ?? null,
    address.districtId ?? null,
    address.localGovernmentId ?? null,
    address.wardId ?? null,
    address.tole ?? null,
  ];
  if (existing[0]) {
    await connection.query(
      'UPDATE addresses SET province_id = ?, district_id = ?, local_government_id = ?, ward_id = ?, tole = ? WHERE id = ?',
      [...params, existing[0].id]
    );
  } else {
    await connection.query(
      'INSERT INTO addresses (member_id, address_type, province_id, district_id, local_government_id, ward_id, tole, is_current) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
      [memberId, addressType, ...params]
    );
  }
}

async function attachJunction(connection, table, memberColumn, optionColumn, memberId, optionIds) {
  for (const optionId of optionIds) {
    if (optionId == null) continue;
    await connection.query(`INSERT IGNORE INTO ${table} (${memberColumn}, ${optionColumn}) VALUES (?, ?)`, [
      memberId,
      optionId,
    ]);
  }
}

/**
 * Creates or updates one member's full domain record from a staged row's normalized
 * data. Caller (import.service.js) wraps this in a single per-row transaction: on any
 * error here, the caller rolls back so this row leaves no partial data behind while
 * the rest of the batch continues (spec section 3, "per-row transactions").
 */
export async function commitRow(connection, normalized, { existingMemberId } = {}) {
  const { member, addresses, nccProfile, association, organizations, socialActivity } = normalized;

  let memberId = existingMemberId ?? null;
  let action;

  if (memberId) {
    await connection.query(
      `UPDATE alumni_members SET
         full_name = ?, gender_id = COALESCE(?, gender_id), primary_phone = COALESCE(?, primary_phone),
         primary_email = COALESCE(?, primary_email), self_reported_email = COALESCE(?, self_reported_email),
         life_status_id = COALESCE(?, life_status_id), education_level_id = COALESCE(?, education_level_id)
       WHERE id = ?`,
      [
        member.fullName,
        member.genderId,
        member.primaryPhone,
        member.primaryEmail,
        member.selfReportedEmail,
        member.lifeStatusId,
        member.educationLevelId,
        memberId,
      ]
    );
    action = 'UPDATED';
  } else {
    const publicId = randomUUID();
    const [result] = await connection.query(
      `INSERT INTO alumni_members
         (public_id, full_name, gender_id, primary_phone, primary_email, self_reported_email, life_status_id, education_level_id, status_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        publicId,
        member.fullName,
        member.genderId,
        member.primaryPhone,
        member.primaryEmail,
        member.selfReportedEmail,
        member.lifeStatusId,
        member.educationLevelId,
        DEFAULT_MEMBER_STATUS_ID,
      ]
    );
    memberId = result.insertId;
    action = 'INSERTED';
  }

  if (
    nccProfile.serviceNumber ||
    nccProfile.batchId ||
    nccProfile.divisionId ||
    nccProfile.rankId ||
    nccProfile.trainingSchoolId ||
    nccProfile.trainingYearBs
  ) {
    await connection.query(
      `INSERT INTO ncc_profiles
         (member_id, service_number, batch_id, batch_raw, division_id, training_year_bs, training_year_raw, training_school_id, passed_out_location, rank_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         service_number = COALESCE(VALUES(service_number), service_number),
         batch_id = COALESCE(VALUES(batch_id), batch_id),
         batch_raw = COALESCE(VALUES(batch_raw), batch_raw),
         division_id = COALESCE(VALUES(division_id), division_id),
         training_year_bs = COALESCE(VALUES(training_year_bs), training_year_bs),
         training_year_raw = COALESCE(VALUES(training_year_raw), training_year_raw),
         training_school_id = COALESCE(VALUES(training_school_id), training_school_id),
         passed_out_location = COALESCE(VALUES(passed_out_location), passed_out_location),
         rank_id = COALESCE(VALUES(rank_id), rank_id)`,
      [
        memberId,
        nccProfile.serviceNumber,
        nccProfile.batchId,
        nccProfile.batchRaw,
        nccProfile.divisionId,
        nccProfile.trainingYearBs,
        nccProfile.trainingYearRaw,
        nccProfile.trainingSchoolId,
        nccProfile.passedOutLocation,
        nccProfile.rankId,
      ]
    );
  }

  await upsertAddress(connection, memberId, 'PERMANENT', addresses.PERMANENT);
  await upsertAddress(connection, memberId, 'TEMPORARY', addresses.TEMPORARY);

  if (association.membershipStatus) {
    await connection.query(
      `INSERT INTO alumni_association_memberships (member_id, association_level_id, membership_status)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE association_level_id = COALESCE(VALUES(association_level_id), association_level_id), membership_status = VALUES(membership_status)`,
      [memberId, association.associationLevelId, association.membershipStatus]
    );
  }

  for (const org of organizations) {
    const orgId = await findOrCreateOrganization(connection, org);
    if (orgId)
      await connection.query('INSERT IGNORE INTO member_organizations (member_id, organization_id) VALUES (?, ?)', [
        memberId,
        orgId,
      ]);
  }

  await attachJunction(connection, 'member_skills', 'member_id', 'skill_id', memberId, normalized.skillIds);
  await attachJunction(
    connection,
    'member_activity_barriers',
    'member_id',
    'activity_barrier_reason_id',
    memberId,
    normalized.activityBarrierIds
  );
  await attachJunction(
    connection,
    'member_activity_types',
    'member_id',
    'activity_type_id',
    memberId,
    normalized.activityTypeIds
  );
  await attachJunction(
    connection,
    'member_contact_preferences',
    'member_id',
    'contact_method_id',
    memberId,
    normalized.contactMethodIds
  );
  await attachJunction(
    connection,
    'member_future_plans',
    'member_id',
    'future_plan_option_id',
    memberId,
    normalized.futurePlanOptionIds
  );
  await attachJunction(
    connection,
    'member_training_impacts',
    'member_id',
    'training_impact_option_id',
    memberId,
    normalized.trainingImpactOptionIds
  );

  if (socialActivity.description || socialActivity.location || socialActivity.activityDateRaw) {
    await connection.query(
      `INSERT INTO social_activities (member_id, location, activity_date_raw, description, coordination_details, effectiveness)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        memberId,
        socialActivity.location,
        socialActivity.activityDateRaw,
        socialActivity.description,
        socialActivity.coordinationDetails,
        socialActivity.effectiveness,
      ]
    );
  }

  await connection.query(
    `INSERT INTO emergency_profiles (member_id, is_available, last_verified_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE is_available = VALUES(is_available), last_verified_at = CURRENT_TIMESTAMP`,
    [memberId, normalized.emergencyAvailable ? 1 : 0]
  );

  return { action, memberId };
}
