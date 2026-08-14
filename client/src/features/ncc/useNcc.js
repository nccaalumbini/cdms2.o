import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { nccApi } from '../../services/api/ncc.js';
import { referenceDataApi } from '../../services/api/referenceData.js';

export function useNccBatches() {
  return useQuery({ queryKey: ['ncc', 'batches'], queryFn: nccApi.listBatches });
}

export function useNccDivisions() {
  return useQuery({ queryKey: ['ncc', 'divisions'], queryFn: referenceDataApi.listNccDivisions, staleTime: Infinity });
}

export function useNccRanks() {
  return useQuery({ queryKey: ['ncc', 'ranks'], queryFn: referenceDataApi.listNccRanks, staleTime: Infinity });
}

export function useNccTrainingSchools() {
  return useQuery({
    queryKey: ['ncc', 'training-schools'],
    queryFn: referenceDataApi.listNccTrainingSchools,
    staleTime: Infinity,
  });
}

export function useNccProfile(publicId) {
  return useQuery({
    queryKey: ['members', publicId, 'ncc-profile'],
    queryFn: () => nccApi.getProfile(publicId),
    enabled: !!publicId,
  });
}

export function useUpsertNccProfile(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => nccApi.upsertProfile(publicId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'ncc-profile'] }),
  });
}
