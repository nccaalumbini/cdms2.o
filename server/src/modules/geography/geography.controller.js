import { geographyService } from './geography.service.js';
import { sendSuccess } from '../../utils/response.js';

export const geographyController = {
  async listProvinces(req, res) {
    const provinces = await geographyService.listProvinces();
    sendSuccess(res, provinces);
  },

  async listDistricts(req, res) {
    const districts = await geographyService.listDistricts(req.params.id);
    sendSuccess(res, districts);
  },

  async listLocalGovernments(req, res) {
    const localGovernments = await geographyService.listLocalGovernments(req.params.id);
    sendSuccess(res, localGovernments);
  },

  async listWards(req, res) {
    const wards = await geographyService.listWards(req.params.id);
    sendSuccess(res, wards);
  },
};
