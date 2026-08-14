import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { membersApi } from '../../services/api/members.js';

const membersKey = (params) => ['members', params];

export function useMembers(params) {
  return useQuery({
    queryKey: membersKey(params),
    queryFn: () => membersApi.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: membersApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
  });
}

export function useMember(publicId) {
  return useQuery({
    queryKey: ['members', 'detail', publicId],
    queryFn: () => membersApi.getByPublicId(publicId),
    enabled: !!publicId,
  });
}

export function useUpdateMember(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => membersApi.update(publicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', 'detail', publicId] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}
