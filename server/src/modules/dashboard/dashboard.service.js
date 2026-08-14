import { dashboardRepository } from './dashboard.repository.js';

export const dashboardService = {
  getOverview: dashboardRepository.getOverview,
  getGeographyDistribution: dashboardRepository.getGeographyDistribution,
  getNccDistribution: dashboardRepository.getNccDistribution,
  getDemographics: dashboardRepository.getDemographics,
};
