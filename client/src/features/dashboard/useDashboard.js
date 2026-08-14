import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../services/api/dashboard.js';

export function useDashboardOverview() {
  return useQuery({ queryKey: ['dashboard', 'overview'], queryFn: dashboardApi.getOverview });
}

export function useDashboardGeography() {
  return useQuery({ queryKey: ['dashboard', 'geography'], queryFn: dashboardApi.getGeography });
}

export function useDashboardNcc() {
  return useQuery({ queryKey: ['dashboard', 'ncc'], queryFn: dashboardApi.getNcc });
}

export function useDashboardDemographics() {
  return useQuery({ queryKey: ['dashboard', 'demographics'], queryFn: dashboardApi.getDemographics });
}
