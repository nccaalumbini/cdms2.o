import { useQuery } from '@tanstack/react-query';
import { memberProfileApi } from '../../services/api/memberProfile.js';

export function useMemberProfileExtras(publicId) {
  return useQuery({
    queryKey: ['members', publicId, 'profile-extras'],
    queryFn: () => memberProfileApi.getExtras(publicId),
    enabled: !!publicId,
  });
}
