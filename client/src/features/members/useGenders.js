import { useQuery } from '@tanstack/react-query';
import { referenceDataApi } from '../../services/api/referenceData.js';

export function useGenders() {
  return useQuery({
    queryKey: ['genders'],
    queryFn: () => referenceDataApi.listGenders(),
    staleTime: Infinity, // reference data, effectively static within a session
  });
}
