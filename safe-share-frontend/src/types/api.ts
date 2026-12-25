export interface UploadUrlResponse { url: string; id: string }

export interface FileStats {
    totalFiles: number;
    totalSizeBytes: number;
}

export interface FileListItem {
    id: string;
    fileName: string;
    fileExtension: string;
    contentType: string;
    size: number;
    uploadedAt: string | null;
}