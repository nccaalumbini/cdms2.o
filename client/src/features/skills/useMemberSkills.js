import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { memberSkillsApi } from '../../services/api/memberSkills.js';
import { referenceDataApi } from '../../services/api/referenceData.js';

export function useAllSkills() {
  return useQuery({ queryKey: ['skills', 'catalog'], queryFn: referenceDataApi.listSkills, staleTime: Infinity });
}

export function useMemberSkills(publicId) {
  return useQuery({
    queryKey: ['members', publicId, 'skills'],
    queryFn: () => memberSkillsApi.list(publicId),
    enabled: !!publicId,
  });
}

export function useAttachSkill(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (skillId) => memberSkillsApi.attach(publicId, skillId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'skills'] }),
  });
}

export function useDetachSkill(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (skillId) => memberSkillsApi.detach(publicId, skillId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'skills'] }),
  });
}
