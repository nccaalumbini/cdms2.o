import { emergencyProfileRepository } from './emergency-profile.repository.js';
import { memberRepository } from '../members/member.repository.js';
import { NotFoundError } from '../../shared/errors/AppError.js';

async function resolveMemberId(publicId) {
  const member = await memberRepository.findByPublicId(publicId);
  if (!member) throw new NotFoundError('Member not found.');
  return member.id;
}

export const emergencyProfileService = {
  async get(publicId) {
    const memberId = await resolveMemberId(publicId);
    return emergencyProfileRepository.findByMemberId(memberId);
  },

  async upsert(publicId, payload) {
    const memberId = await resolveMemberId(publicId);
    await emergencyProfileRepository.upsert(memberId, payload);
    return emergencyProfileRepository.findByMemberId(memberId);
  },
};
