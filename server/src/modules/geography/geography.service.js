import { geographyRepository } from './geography.repository.js';
import { NotFoundError } from '../../shared/errors/AppError.js';

export const geographyService = {
  listProvinces() {
    return geographyRepository.listProvinces();
  },

  async listDistricts(provinceId) {
    const province = await geographyRepository.findProvinceById(provinceId);
    if (!province) throw new NotFoundError('Province not found.');
    return geographyRepository.listDistrictsByProvince(provinceId);
  },

  async listLocalGovernments(districtId) {
    const district = await geographyRepository.findDistrictById(districtId);
    if (!district) throw new NotFoundError('District not found.');
    return geographyRepository.listLocalGovernmentsByDistrict(districtId);
  },

  async listWards(localGovernmentId) {
    const localGovernment = await geographyRepository.findLocalGovernmentById(localGovernmentId);
    if (!localGovernment) throw new NotFoundError('Local government not found.');
    return geographyRepository.listWardsByLocalGovernment(localGovernmentId);
  },
};
