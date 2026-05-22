import { useCallback, useState } from 'react';
import { uploadService } from '@services/api/uploads';
import type { Upload, UploadPreview } from '@types';
import { AppError } from '@utils/errorHandler';

interface UseUploadState {
  upload: Upload | null;
  preview: UploadPreview | null;
  progress: number;
  isLoading: boolean;
  isPreviewLoading: boolean;
  error: AppError | null;
}

/**
 * Hook for handling file uploads with progress tracking and preview
 */
export const useUpload = () => {
  const [state, setState] = useState<UseUploadState>({
    upload: null,
    preview: null,
    progress: 0,
    isLoading: false,
    isPreviewLoading: false,
    error: null,
  });

  /**
   * Preview a file before uploading
   */
  const previewFile = useCallback(async (file: File) => {
    setState((prev) => ({ ...prev, isPreviewLoading: true, error: null }));

    try {
      const preview = await uploadService.previewExcelFile(file);
      setState((prev) => ({ ...prev, preview, isPreviewLoading: false }));
      return preview;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState((prev) => ({ ...prev, error, isPreviewLoading: false }));
      throw error;
    }
  }, []);

  /**
   * Upload a file with progress tracking
   */
  const uploadFile = useCallback(async (file: File) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null, progress: 0 }));

    try {
      const upload = await uploadService.uploadExcelFile(file, (progress) => {
        setState((prev) => ({ ...prev, progress }));
      });

      setState((prev) => ({
        ...prev,
        upload,
        isLoading: false,
        progress: 100,
      }));

      return upload;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState((prev) => ({ ...prev, error, isLoading: false }));
      throw error;
    }
  }, []);

  /**
   * Poll upload status until completion
   */
  const pollStatus = useCallback(async (uploadId: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const upload = await uploadService.pollUploadStatus(uploadId);
      setState((prev) => ({ ...prev, upload, isLoading: false }));
      return upload;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState((prev) => ({ ...prev, error, isLoading: false }));
      throw error;
    }
  }, []);

  /**
   * Get upload details
   */
  const getUploadDetails = useCallback(async (uploadId: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const upload = await uploadService.getUpload(uploadId);
      setState((prev) => ({ ...prev, upload, isLoading: false }));
      return upload;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState((prev) => ({ ...prev, error, isLoading: false }));
      throw error;
    }
  }, []);

  /**
   * Reprocess failed upload
   */
  const reprocessUpload = useCallback(async (uploadId: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const upload = await uploadService.reprocessUpload(uploadId);
      setState((prev) => ({ ...prev, upload, isLoading: false }));
      return upload;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState((prev) => ({ ...prev, error, isLoading: false }));
      throw error;
    }
  }, []);

  const deleteUpload = useCallback(async (uploadId: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      await uploadService.deleteUpload(uploadId);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState((prev) => ({ ...prev, error, isLoading: false }));
      throw error;
    }
  }, []);

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setState({
      upload: null,
      preview: null,
      progress: 0,
      isLoading: false,
      isPreviewLoading: false,
      error: null,
    });
  }, []);

  return {
    ...state,
    previewFile,
    uploadFile,
    pollStatus,
    getUploadDetails,
    reprocessUpload,
    deleteUpload,
    reset,
  };
};
