import { memberService } from './member.service.js';
import { sendSuccess } from '../../utils/response.js';

export const memberController = {
  async list(req, res) {
    const result = await memberService.list(req.query);
    sendSuccess(res, result.items, { meta: result.meta });
  },

  async getOne(req, res) {
    const member = await memberService.getByPublicId(req.params.publicId);
    sendSuccess(res, member);
  },

  async create(req, res) {
    const member = await memberService.create(req.body);
    sendSuccess(res, member, { status: 201 });
  },

  async update(req, res) {
    const member = await memberService.update(req.params.publicId, req.body);
    sendSuccess(res, member);
  },

  async remove(req, res) {
    await memberService.remove(req.params.publicId);
    res.status(204).end();
  },
};
