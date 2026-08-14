import { memberSkillsService } from './member-skills.service.js';
import { sendSuccess } from '../../utils/response.js';

export const memberSkillsController = {
  async list(req, res) {
    const skills = await memberSkillsService.list(req.params.publicId);
    sendSuccess(res, skills);
  },

  async attach(req, res) {
    const skills = await memberSkillsService.attach(req.params.publicId, req.body.skillId);
    sendSuccess(res, skills, { status: 201 });
  },

  async detach(req, res) {
    await memberSkillsService.detach(req.params.publicId, req.params.skillId);
    res.status(204).end();
  },
};
