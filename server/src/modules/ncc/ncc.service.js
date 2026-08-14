import { nccRepository } from './ncc.repository.js';
import { memberRepository } from '../members/member.repository.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

function toBatchDto(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    batchNumber: row.batch_number,
    nccDivisionId: row.ncc_division_id,
    description: row.description,
    status: row.status,
  };
}

function toProfileDto(row) {
  return {
    memberId: row.member_id,
    serviceNumber: row.service_number,
    batchId: row.batch_id,
    divisionId: row.division_id,
    trainingYearBs: row.training_year_bs,
    trainingYearRaw: row.training_year_raw,
    trainingSchoolId: row.training_school_id,
    passedOutLocation: row.passed_out_location,
    rankId: row.rank_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function resolveMemberId(publicId) {
  const member = await memberRepository.findByPublicId(publicId);
  if (!member) throw new NotFoundError('Member not found.');
  return member.id;
}

export const nccService = {
  async listBatches() {
    const rows = await nccRepository.listBatches();
    return rows.map(toBatchDto);
  },

  async createBatch(payload) {
    const existing = await nccRepository.findBatchByCode(payload.code);
    if (existing) throw new ConflictError('A batch with this code already exists.');
    const id = await nccRepository.createBatch(payload);
    const row = await nccRepository.findBatchById(id);
    return toBatchDto(row);
  },

  async getProfile(publicId) {
    const memberId = await resolveMemberId(publicId);
    const row = await nccRepository.findProfileByMemberId(memberId);
    return row ? toProfileDto(row) : null;
  },

  async upsertProfile(publicId, payload) {
    const memberId = await resolveMemberId(publicId);
    await nccRepository.upsertProfile(memberId, payload);
    const row = await nccRepository.findProfileByMemberId(memberId);
    return toProfileDto(row);
  },
};
