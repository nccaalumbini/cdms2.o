import { socialActivityRepository } from './social-activity.repository.js';
import { memberActivityTypesRepository } from './member-activity-types.repository.js';
import { memberRepository } from '../members/member.repository.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

async function resolveMemberId(publicId) {
  const member = await memberRepository.findByPublicId(publicId);
  if (!member) throw new NotFoundError('Member not found.');
  return member.id;
}

export const activityService = {
  async listActivities(publicId) {
    const memberId = await resolveMemberId(publicId);
    return socialActivityRepository.listForMember(memberId);
  },

  async createActivity(publicId, payload) {
    const memberId = await resolveMemberId(publicId);
    const id = await socialActivityRepository.create(memberId, payload);
    return socialActivityRepository.findById(id);
  },

  async updateActivity(publicId, activityId, payload) {
    const memberId = await resolveMemberId(publicId);
    const activity = await socialActivityRepository.findById(activityId);
    if (!activity || activity.member_id !== memberId) throw new NotFoundError('Activity not found.');
    await socialActivityRepository.update(activityId, payload);
    return socialActivityRepository.findById(activityId);
  },

  async deleteActivity(publicId, activityId) {
    const memberId = await resolveMemberId(publicId);
    const activity = await socialActivityRepository.findById(activityId);
    if (!activity || activity.member_id !== memberId) throw new NotFoundError('Activity not found.');
    await socialActivityRepository.softDelete(activityId);
  },

  async listActivityTypes(publicId) {
    const memberId = await resolveMemberId(publicId);
    return memberActivityTypesRepository.listForMember(memberId);
  },

  async attachActivityType(publicId, activityTypeId) {
    const memberId = await resolveMemberId(publicId);
    if (await memberActivityTypesRepository.exists(memberId, activityTypeId)) {
      throw new ConflictError('This activity type is already attached to the member.');
    }
    await memberActivityTypesRepository.attach(memberId, activityTypeId);
    return memberActivityTypesRepository.listForMember(memberId);
  },

  async detachActivityType(publicId, activityTypeId) {
    const memberId = await resolveMemberId(publicId);
    await memberActivityTypesRepository.detach(memberId, activityTypeId);
  },
};
