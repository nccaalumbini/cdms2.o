import { organizationRepository } from './organization.repository.js';
import { memberOrganizationsRepository } from './member-organizations.repository.js';
import { memberRepository } from '../members/member.repository.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

async function resolveMemberId(publicId) {
  const member = await memberRepository.findByPublicId(publicId);
  if (!member) throw new NotFoundError('Member not found.');
  return member.id;
}

export const organizationService = {
  list() {
    return organizationRepository.list();
  },

  async create(payload) {
    const existing = await organizationRepository.findByNameEn(payload.nameEn);
    if (existing) throw new ConflictError('An organization with this name already exists.');
    const id = await organizationRepository.create(payload);
    return organizationRepository.findById(id);
  },

  async listForMember(publicId) {
    const memberId = await resolveMemberId(publicId);
    return memberOrganizationsRepository.listForMember(memberId);
  },

  async attach(publicId, payload) {
    const memberId = await resolveMemberId(publicId);
    const organization = await organizationRepository.findById(payload.organizationId);
    if (!organization) throw new NotFoundError('Organization not found.');
    if (await memberOrganizationsRepository.exists(memberId, payload.organizationId)) {
      throw new ConflictError('This organization is already attached to the member.');
    }
    await memberOrganizationsRepository.attach(memberId, payload);
    return memberOrganizationsRepository.listForMember(memberId);
  },

  async detach(publicId, organizationId) {
    const memberId = await resolveMemberId(publicId);
    await memberOrganizationsRepository.detach(memberId, organizationId);
  },
};
