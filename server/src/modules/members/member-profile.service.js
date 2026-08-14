import { memberProfileRepository } from './member-profile.repository.js';
import { memberRepository } from './member.repository.js';
import { NotFoundError } from '../../shared/errors/AppError.js';

export const memberProfileService = {
  async getExtras(publicId) {
    const member = await memberRepository.findByPublicId(publicId);
    if (!member) throw new NotFoundError('Member not found.');

    const [lookups, association, futurePlans, trainingImpacts, contactPreferences] = await Promise.all([
      memberProfileRepository.getLookups(member.id),
      memberProfileRepository.getAssociationMembership(member.id),
      memberProfileRepository.getFuturePlans(member.id),
      memberProfileRepository.getTrainingImpacts(member.id),
      memberProfileRepository.getContactPreferences(member.id),
    ]);

    return {
      lifeStatus: lookups?.life_status_id
        ? { id: lookups.life_status_id, nameEn: lookups.life_status_name, nameNe: lookups.life_status_name_ne }
        : null,
      educationLevel: lookups?.education_level_id
        ? { id: lookups.education_level_id, nameEn: lookups.education_level_name, nameNe: lookups.education_level_name_ne }
        : null,
      association: association
        ? {
            membershipStatus: association.membership_status,
            associationLevel: association.association_level_id
              ? { id: association.association_level_id, nameEn: association.association_level_name, nameNe: association.association_level_name_ne }
              : null,
          }
        : null,
      futurePlans: futurePlans.map((p) => ({ id: p.id, code: p.code, nameEn: p.name_en, nameNe: p.name_ne })),
      trainingImpacts: trainingImpacts.map((t) => ({ id: t.id, code: t.code, nameEn: t.name_en, nameNe: t.name_ne })),
      contactPreferences: contactPreferences.map((c) => ({ id: c.id, code: c.code, nameEn: c.name_en, nameNe: c.name_ne })),
    };
  },
};
