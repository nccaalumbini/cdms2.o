export function toMemberDto(row) {
  return {
    id: row.public_id,
    fullName: row.full_name,
    fullNameNe: row.full_name_ne,
    genderId: row.gender_id,
    primaryPhone: row.primary_phone,
    primaryEmail: row.primary_email,
    selfReportedEmail: row.self_reported_email,
    statusId: row.status_id,
    lifeStatusId: row.life_status_id,
    educationLevelId: row.education_level_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
