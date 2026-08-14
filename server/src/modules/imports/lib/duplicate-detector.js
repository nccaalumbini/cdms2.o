import { pool } from '../../../config/database.js';
import { normalizeForNameMatch } from './normalize.js';
import { IMPORT_ROW_DUPLICATE_STATUS as STATUS } from '../../../config/constants.js';

function nameBatchSchoolKey(nameNormalized, batchId, trainingSchoolId) {
  if (!nameNormalized || !batchId || !trainingSchoolId) return null;
  return `${nameNormalized}::${batchId}::${trainingSchoolId}`;
}

/**
 * Implements the approved duplicate hierarchy (spec section 10):
 *   STRONG: primary_email exact, primary_phone exact
 *   MEDIUM: service_number exact, normalized(name + batch + training school)
 *   WEAK:   name alone — intentionally never checked; name alone must never drive
 *           automatic identity resolution.
 *
 * Matches against already-committed DB members are classified UPDATE_EXISTING.
 * Matches against another row already seen earlier in the *same* import batch are
 * classified EXACT_DUPLICATE (STRONG tier) or POSSIBLE_DUPLICATE (MEDIUM tier) — never
 * silently merged; both remain visible in the review/preview step.
 */
export class DuplicateDetector {
  constructor() {
    this.byEmail = new Map();
    this.byPhone = new Map();
    this.byServiceNumber = new Map();
    this.byNameBatchSchool = new Map();
  }

  async loadExisting() {
    const [rows] = await pool.query(`
      SELECT m.id AS member_id, m.public_id, m.primary_email, m.primary_phone, m.full_name,
             p.service_number, p.batch_id, p.training_school_id
      FROM alumni_members m
      LEFT JOIN ncc_profiles p ON p.member_id = m.id
      WHERE m.deleted_at IS NULL
    `);
    for (const r of rows) {
      const ref = { source: 'DB', memberId: r.member_id, publicId: r.public_id };
      if (r.primary_email) this.byEmail.set(r.primary_email.toLowerCase(), ref);
      if (r.primary_phone) this.byPhone.set(r.primary_phone, ref);
      if (r.service_number) this.byServiceNumber.set(String(r.service_number).trim(), ref);
      const key = nameBatchSchoolKey(normalizeForNameMatch(r.full_name), r.batch_id, r.training_school_id);
      if (key) this.byNameBatchSchool.set(key, ref);
    }
  }

  /**
   * @param {{rowNo:number, email:?string, phone:?string, serviceNumber:?string, fullNameNormalized:?string, batchId:?number, trainingSchoolId:?number}} candidate
   */
  classify(candidate) {
    const email = candidate.email ? candidate.email.toLowerCase() : null;
    const nameKey = nameBatchSchoolKey(candidate.fullNameNormalized, candidate.batchId, candidate.trainingSchoolId);

    let match = null;
    let tier = null;
    if (email && this.byEmail.has(email)) {
      match = this.byEmail.get(email);
      tier = 'STRONG';
    } else if (candidate.phone && this.byPhone.has(candidate.phone)) {
      match = this.byPhone.get(candidate.phone);
      tier = 'STRONG';
    } else if (candidate.serviceNumber && this.byServiceNumber.has(candidate.serviceNumber)) {
      match = this.byServiceNumber.get(candidate.serviceNumber);
      tier = 'MEDIUM';
    } else if (nameKey && this.byNameBatchSchool.has(nameKey)) {
      match = this.byNameBatchSchool.get(nameKey);
      tier = 'MEDIUM';
    }

    let status;
    if (!match) status = STATUS.NEW;
    else if (match.source === 'DB') status = STATUS.UPDATE_EXISTING;
    else status = tier === 'STRONG' ? STATUS.EXACT_DUPLICATE : STATUS.POSSIBLE_DUPLICATE;

    const rowRef = { source: 'BATCH', rowNo: candidate.rowNo };
    if (email && !this.byEmail.has(email)) this.byEmail.set(email, rowRef);
    if (candidate.phone && !this.byPhone.has(candidate.phone)) this.byPhone.set(candidate.phone, rowRef);
    if (candidate.serviceNumber && !this.byServiceNumber.has(candidate.serviceNumber)) {
      this.byServiceNumber.set(candidate.serviceNumber, rowRef);
    }
    if (nameKey && !this.byNameBatchSchool.has(nameKey)) this.byNameBatchSchool.set(nameKey, rowRef);

    return {
      status,
      matchedTier: tier,
      matchedMemberId: match?.source === 'DB' ? match.memberId : null,
      matchedMemberPublicId: match?.source === 'DB' ? match.publicId : null,
      matchedRowNo: match?.source === 'BATCH' ? match.rowNo : null,
    };
  }
}
