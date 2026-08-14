import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addressesApi } from '../../services/api/addresses.js';

const key = (publicId) => ['members', publicId, 'addresses'];

export function useMemberAddresses(publicId) {
  return useQuery({
    queryKey: key(publicId),
    queryFn: () => addressesApi.listForMember(publicId),
    enabled: !!publicId,
  });
}

export function useCreateAddress(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => addressesApi.create(publicId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(publicId) }),
  });
}

export function useUpdateAddress(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ addressId, payload }) => addressesApi.update(publicId, addressId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(publicId) }),
  });
}

export function useDeleteAddress(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (addressId) => addressesApi.remove(publicId, addressId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(publicId) }),
  });
}
