import { memberSkillsRepository } from './member-skills.repository.js';
import { memberRepository } from '../members/member.repository.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

async function resolveMemberId(publicId) {
  const member = await memberRepository.findByPublicId(publicId);
  if (!member) throw new NotFoundError('Member not found.');
  return member.id;
}

export const memberSkillsService = {
  async list(publicId) {
    const memberId = await resolveMemberId(publicId);
    return memberSkillsRepository.listForMember(memberId);
  },

  async attach(publicId, skillId) {
    const memberId = await resolveMemberId(publicId);
    if (await memberSkillsRepository.exists(memberId, skillId)) {
      throw new ConflictError('This skill is already attached to the member.');
    }
    await memberSkillsRepository.attach(memberId, skillId);
    return memberSkillsRepository.listForMember(memberId);
  },

  async detach(publicId, skillId) {
    const memberId = await resolveMemberId(publicId);
    await memberSkillsRepository.detach(memberId, skillId);
  },
};
