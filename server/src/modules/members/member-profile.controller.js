import { memberProfileService } from './member-profile.service.js';
import { sendSuccess } from '../../utils/response.js';

export const memberProfileController = {
  async getExtras(req, res) {
    const data = await memberProfileService.getExtras(req.params.publicId);
    sendSuccess(res, data);
  },
};
