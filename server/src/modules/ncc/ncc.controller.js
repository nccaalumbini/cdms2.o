import { nccService } from './ncc.service.js';
import { sendSuccess } from '../../utils/response.js';

export const nccController = {
  async listBatches(req, res) {
    const batches = await nccService.listBatches();
    sendSuccess(res, batches);
  },

  async createBatch(req, res) {
    const batch = await nccService.createBatch(req.body);
    sendSuccess(res, batch, { status: 201 });
  },

  async getProfile(req, res) {
    const profile = await nccService.getProfile(req.params.publicId);
    sendSuccess(res, profile);
  },

  async upsertProfile(req, res) {
    const profile = await nccService.upsertProfile(req.params.publicId, req.body);
    sendSuccess(res, profile);
  },
};
