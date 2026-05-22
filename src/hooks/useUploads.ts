import { useCallback } from 'react';
import { useFetch } from './useFetch';
import { uploadService } from '@services/api/uploads';
import type { Upload } from '@types';

interface UploadListResponse {
  uploads: Upload[];
  total: number;
  page: number;
  pageSize: number;
}

export const useUploads = (page: number = 1, pageSize: number = 20) => {
  const fetchUploads = useCallback(async () => uploadService.listUploads(page, pageSize), [page, pageSize]);
  const { data, isLoading, error, refetch } = useFetch<UploadListResponse>(fetchUploads);

  return {
    uploads: data?.uploads ?? [],
    total: data?.total ?? 0,
    currentPage: data?.page ?? page,
    pageSize: data?.pageSize ?? pageSize,
    isLoading,
    error,
    refetch,
  };
};