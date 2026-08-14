import { activityService } from './activity.service.js';
import { sendSuccess } from '../../utils/response.js';

export const activityController = {
  async listActivities(req, res) {
    sendSuccess(res, await activityService.listActivities(req.params.publicId));
  },

  async createActivity(req, res) {
    const activity = await activityService.createActivity(req.params.publicId, req.body);
    sendSuccess(res, activity, { status: 201 });
  },

  async updateActivity(req, res) {
    const activity = await activityService.updateActivity(req.params.publicId, req.params.activityId, req.body);
    sendSuccess(res, activity);
  },

  async deleteActivity(req, res) {
    await activityService.deleteActivity(req.params.publicId, req.params.activityId);
    res.status(204).end();
  },

  async listActivityTypes(req, res) {
    sendSuccess(res, await activityService.listActivityTypes(req.params.publicId));
  },

  async attachActivityType(req, res) {
    const types = await activityService.attachActivityType(req.params.publicId, req.body.activityTypeId);
    sendSuccess(res, types, { status: 201 });
  },

  async detachActivityType(req, res) {
    await activityService.detachActivityType(req.params.publicId, req.params.activityTypeId);
    res.status(204).end();
  },
};
