import { randomUUID } from 'node:crypto';
import { memberRepository } from './member.repository.js';
import { toMemberDto } from './member.mapper.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';
import { withTransaction } from '../../config/database.js';

const DEFAULT_STATUS_ID = 1; // ACTIVE, seeded in member_statuses

export const memberService = {
  async list(query) {
    const { rows, total } = await memberRepository.list(query);
    return {
      items: rows.map(toMemberDto),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  },

  async getByPublicId(publicId) {
    const row = await memberRepository.findByPublicId(publicId);
    if (!row) throw new NotFoundError('Member not found.');
    return toMemberDto(row);
  },

  async create(payload) {
    if (payload.primaryEmail) {
      const existing = await memberRepository.findByEmail(payload.primaryEmail);
      if (existing) throw new ConflictError('A member with this email already exists.');
    }

    const publicId = randomUUID();
    const id = await withTransaction((connection) =>
      memberRepository.create(connection, {
        publicId,
        fullName: payload.fullName,
        fullNameNe: payload.fullNameNe,
        genderId: payload.genderId,
        primaryPhone: payload.primaryPhone,
        primaryEmail: payload.primaryEmail,
        statusId: payload.statusId ?? DEFAULT_STATUS_ID,
      })
    );

    const row = await memberRepository.findById(id);
    return toMemberDto(row);
  },

  async update(publicId, payload) {
    const existing = await memberRepository.findByPublicId(publicId);
    if (!existing) throw new NotFoundError('Member not found.');

    if (payload.primaryEmail && payload.primaryEmail !== existing.primary_email) {
      const emailOwner = await memberRepository.findByEmail(payload.primaryEmail);
      if (emailOwner) throw new ConflictError('A member with this email already exists.');
    }

    await memberRepository.update(existing.id, payload);
    const row = await memberRepository.findById(existing.id);
    return toMemberDto(row);
  },

  async remove(publicId) {
    const existing = await memberRepository.findByPublicId(publicId);
    if (!existing) throw new NotFoundError('Member not found.');
    await memberRepository.softDelete(existing.id);
  },
};
