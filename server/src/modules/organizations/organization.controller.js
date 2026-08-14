import { organizationService } from './organization.service.js';
import { sendSuccess } from '../../utils/response.js';

export const organizationController = {
  async list(req, res) {
    const organizations = await organizationService.list();
    sendSuccess(res, organizations);
  },

  async create(req, res) {
    const organization = await organizationService.create(req.body);
    sendSuccess(res, organization, { status: 201 });
  },

  async listForMember(req, res) {
    const organizations = await organizationService.listForMember(req.params.publicId);
    sendSuccess(res, organizations);
  },

  async attach(req, res) {
    const organizations = await organizationService.attach(req.params.publicId, req.body);
    sendSuccess(res, organizations, { status: 201 });
  },

  async detach(req, res) {
    await organizationService.detach(req.params.publicId, req.params.organizationId);
    res.status(204).end();
  },
};
