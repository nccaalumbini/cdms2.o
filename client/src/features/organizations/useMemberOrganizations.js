import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { organizationsApi } from '../../services/api/organizations.js';

export function useAllOrganizations() {
  return useQuery({ queryKey: ['organizations', 'catalog'], queryFn: organizationsApi.list });
}

export function useMemberOrganizations(publicId) {
  return useQuery({
    queryKey: ['members', publicId, 'organizations'],
    queryFn: () => organizationsApi.listForMember(publicId),
    enabled: !!publicId,
  });
}

export function useAttachOrganization(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => organizationsApi.attach(publicId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'organizations'] }),
  });
}

export function useDetachOrganization(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (organizationId) => organizationsApi.detach(publicId, organizationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members', publicId, 'organizations'] }),
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['organizations', 'catalog'] }),
  });
}
