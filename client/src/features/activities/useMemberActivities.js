import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { activitiesApi } from '../../services/api/activities.js';
import { referenceDataApi } from '../../services/api/referenceData.js';

export function useActivityTypeOptions() {
  return useQuery({
    queryKey: ['activity-types', 'catalog'],
    queryFn: referenceDataApi.listActivityTypes,
    staleTime: Infinity,
  });
}

export function useMemberActivities(publicId) {
  return useQuery({
    queryKey: ['members', publicId, 'activities'],
    queryFn: () => activitiesApi.list(publicId),
    enabled: !!publicId,
  });
}

export function useCreateActivity(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => activitiesApi.create(publicId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'activities'] }),
  });
}

export function useDeleteActivity(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (activityId) => activitiesApi.remove(publicId, activityId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'activities'] }),
  });
}
