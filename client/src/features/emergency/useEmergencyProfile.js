import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { emergencyApi } from '../../services/api/emergency.js';

export function useEmergencyProfile(publicId) {
  return useQuery({
    queryKey: ['members', publicId, 'emergency-profile'],
    queryFn: () => emergencyApi.get(publicId),
    enabled: !!publicId,
  });
}

export function useUpsertEmergencyProfile(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => emergencyApi.upsert(publicId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'emergency-profile'] }),
  });
}
