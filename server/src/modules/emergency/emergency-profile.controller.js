import { emergencyProfileService } from './emergency-profile.service.js';
import { sendSuccess } from '../../utils/response.js';

export const emergencyProfileController = {
  async get(req, res) {
    sendSuccess(res, await emergencyProfileService.get(req.params.publicId));
  },

  async upsert(req, res) {
    sendSuccess(res, await emergencyProfileService.upsert(req.params.publicId, req.body));
  },
};
