import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type {
  Upload,
  UploadPreview,
  UploadStatusResponse,
  ApiResponse,
} from '@types';

type RawUpload = {
  id: number | string;
  user_id?: number | string;
  original_filename?: string;
  content_type?: string | null;
  size?: number;
  status?: string;
  error?: string | null;
  created_at?: string;
  processed_at?: string | null;
  rows_total?: number | null;
  rows_inserted?: number | null;
};

const unwrapData = <T>(payload: T | ApiResponse<T>): T => {
  if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
};

const normalizeUploadStatus = (value: string | undefined): Upload['status'] => {
  if (value === 'complete') {
    return 'completed';
  }
  if (value === 'deleted') {
    return 'failed';
  }
  if (value === 'processing' || value === 'pending' || value === 'failed' || value === 'completed') {
    return value;
  }
  return 'pending';
};

const mapUpload = (raw: RawUpload): Upload => {
  const totalRows = Number(raw.rows_total ?? 0);
  const processedRows = Number(raw.rows_inserted ?? 0);
  const progress = totalRows > 0 ? Math.min(100, Math.round((processedRows / totalRows) * 100)) : 0;

  return {
    id: String(raw.id),
    userId: String(raw.user_id ?? ''),
    fileName: String(raw.original_filename ?? 'Upload'),
    fileSize: Number(raw.size ?? 0),
    fileType: String(raw.content_type ?? ''),
    status: normalizeUploadStatus(raw.status),
    progress,
    processedRows,
    totalRows,
    createdAt: String(raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.processed_at ?? raw.created_at ?? new Date().toISOString()),
    completedAt: raw.processed_at ? String(raw.processed_at) : undefined,
    error: raw.error ? String(raw.error) : undefined,
  };
};

/**
 * Uploads Service - Handle file uploads with progress tracking
 * Features:
 * - Excel file preview before import
 * - Upload with progress tracking
 * - Upload status polling
 * - Reprocess uploads
 * - Download uploaded files
 */
class UploadService {
  /**
   * Preview Excel file before upload to check for validation errors
   * @param file The Excel file to preview
   */
  async previewExcelFile(file: File): Promise<UploadPreview> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<any>(
      API_ENDPOINTS.UPLOADS.PREVIEW,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    const raw = unwrapData<any>(response.data);
    return {
      fileName: file.name,
      totalRows: Number(raw?.total_rows ?? 0),
      validRows: Number(raw?.valid_rows ?? 0),
      invalidRows: Number(raw?.invalid_rows ?? 0),
      columns: Array.isArray(raw?.detected_columns) ? raw.detected_columns : [],
      sampleData: [],
      estimatedDuplicates: Number(raw?.duplicate_rows ?? 0),
      validationWarnings: Array.isArray(raw?.validation_errors)
        ? raw.validation_errors.map((item: any) => ({
            row: Number(item.row_number ?? 0),
            column: 'row',
            message: String(item.message ?? 'Validation issue'),
            severity: 'error' as const,
          }))
        : [],
    };
  }

  /**
   * Upload Excel file for transaction import
   * @param file The Excel file to upload
   * @param onProgress Callback for upload progress (0-100)
   */
  async uploadExcelFile(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<Upload> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<any>(
      API_ENDPOINTS.UPLOADS.UPLOAD_EXCEL,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress?.(progress);
          }
        },
      }
    );
    const raw = unwrapData<any>(response.data);
    return {
      id: String(Date.now()),
      userId: '',
      fileName: String(raw?.file_name ?? file.name),
      fileSize: file.size,
      fileType: file.type,
      status: 'completed',
      progress: 100,
      processedRows: Number(raw?.inserted_rows ?? 0),
      totalRows: Number(raw?.total_rows ?? 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      error: undefined,
    };
  }

  /**
   * Get upload status
   * @param uploadId The upload ID
   */
  async getUploadStatus(uploadId: string): Promise<UploadStatusResponse> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.UPLOADS.STATUS(uploadId)
    );
    const raw = unwrapData<any>(response.data);
    const totalRows = Number(raw?.rows_total ?? 0);
    const processedRows = Number(raw?.rows_inserted ?? 0);
    const progress = totalRows > 0 ? Math.min(100, Math.round((processedRows / totalRows) * 100)) : 0;

    return {
      uploadId: String(raw?.id ?? uploadId),
      status: normalizeUploadStatus(raw?.status),
      progress,
      processedRows,
      totalRows,
      error: raw?.error ?? undefined,
    };
  }

  /**
   * Get upload details
   * @param uploadId The upload ID
   */
  async getUpload(uploadId: string): Promise<Upload> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.UPLOADS.DETAIL(uploadId)
    );
    const raw = unwrapData<RawUpload>(response.data);
    return mapUpload(raw);
  }

  /**
   * List all uploads
   * @param page Page number (default: 1)
   * @param pageSize Items per page (default: 20)
   */
  async listUploads(
    page: number = 1,
    pageSize: number = 20
  ): Promise<{
    uploads: Upload[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const response = await apiClient.get<any>(API_ENDPOINTS.UPLOADS.LIST, {
      params: { page, pageSize },
    });
    const raw = unwrapData<any>(response.data);
    const items = Array.isArray(raw?.uploads) ? raw.uploads.map((item: RawUpload) => mapUpload(item)) : [];

    return {
      uploads: items,
      total: items.length,
      page,
      pageSize,
    };
  }

  /**
   * Download uploaded file
   * @param uploadId The upload ID
   */
  async downloadUpload(uploadId: string): Promise<Blob> {
    const response = await apiClient.get(API_ENDPOINTS.UPLOADS.DOWNLOAD(uploadId), {
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Reprocess failed upload
   * @param uploadId The upload ID
   */
  async reprocessUpload(uploadId: string): Promise<Upload> {
    const response = await apiClient.post<any>(
      API_ENDPOINTS.UPLOADS.REPROCESS(uploadId)
    );
    const raw = unwrapData<any>(response.data);
    return {
      id: uploadId,
      userId: '',
      fileName: String(raw?.file_name ?? 'Upload'),
      fileSize: 0,
      fileType: '',
      status: 'completed',
      progress: 100,
      processedRows: Number(raw?.inserted_rows ?? 0),
      totalRows: Number(raw?.total_rows ?? 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      error: undefined,
    };
  }

  async deleteUpload(uploadId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.UPLOADS.DETAIL(uploadId));
  }

  /**
   * Poll upload status until completion
   * @param uploadId The upload ID
   * @param maxAttempts Maximum polling attempts (default: 60)
   * @param interval Polling interval in ms (default: 1000)
   */
  async pollUploadStatus(
    uploadId: string,
    maxAttempts: number = 60,
    interval: number = 1000
  ): Promise<Upload> {
    let attempts = 0;

    while (attempts < maxAttempts) {
      const status = await this.getUploadStatus(uploadId);

      if (status.status === 'completed' || status.status === 'failed') {
        return this.getUpload(uploadId);
      }

      attempts++;
      await new Promise((resolve) => setTimeout(resolve, interval));
    }

    throw new Error('Upload status polling timeout');
  }
}

export const uploadService = new UploadService();

export default uploadService;
