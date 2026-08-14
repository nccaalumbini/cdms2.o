import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { importsApi } from '../../services/api/imports.js';

export function useImportBatches(params) {
  return useQuery({
    queryKey: ['imports', params],
    queryFn: () => importsApi.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useImportBatch(publicId, { refetchInterval } = {}) {
  return useQuery({
    queryKey: ['imports', 'detail', publicId],
    queryFn: () => importsApi.getOne(publicId),
    enabled: !!publicId,
    refetchInterval,
  });
}

export function useImportPreview(publicId, params) {
  return useQuery({
    queryKey: ['imports', publicId, 'preview', params],
    queryFn: () => importsApi.preview(publicId, params),
    enabled: !!publicId,
  });
}

export function useImportErrors(publicId, params) {
  return useQuery({
    queryKey: ['imports', publicId, 'errors', params],
    queryFn: () => importsApi.errors(publicId, params),
    enabled: !!publicId,
  });
}

export function useUploadImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, onUploadProgress }) => importsApi.upload(file, onUploadProgress),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['imports'] }),
  });
}

export function useCommitImport(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => importsApi.commit(publicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imports', 'detail', publicId] });
      queryClient.invalidateQueries({ queryKey: ['imports', publicId] });
    },
  });
}

export function useCancelImport(publicId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => importsApi.cancel(publicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imports', 'detail', publicId] });
      queryClient.invalidateQueries({ queryKey: ['imports'] });
    },
  });
}
