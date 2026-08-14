import { dashboardService } from './dashboard.service.js';
import { sendSuccess } from '../../utils/response.js';

export const dashboardController = {
  async overview(req, res) {
    sendSuccess(res, await dashboardService.getOverview());
  },
  async geography(req, res) {
    sendSuccess(res, await dashboardService.getGeographyDistribution());
  },
  async ncc(req, res) {
    sendSuccess(res, await dashboardService.getNccDistribution());
  },
  async demographics(req, res) {
    sendSuccess(res, await dashboardService.getDemographics());
  },
};
