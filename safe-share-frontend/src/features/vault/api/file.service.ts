import apiClient from "../../../api/apiClient.ts";
import {endpoints} from "../../../api/endpoints.ts";
import rawClient from "../../../api/rawClient.ts";
import type {FileListItem, FileStats, UploadUrlResponse} from "../../../types/api.ts";

export class FileService {
    static async requestUploadUrl(fileName: string, fileExtension: string, contentType: string, size: number): Promise<UploadUrlResponse> {
        const response = await apiClient<UploadUrlResponse>(endpoints.files.uploadUrl, {method: 'POST', body: JSON.stringify({fileName, fileExtension, contentType, size})})
        if (!response) {
            throw new Error("Cannot fetch upload url.");
        }

        return response;
    }

    static async requestDownloadUrl(fileId: string): Promise<string> {
        const response = await apiClient<{ url: string }>(endpoints.files.downloadUrl(fileId), {method: 'GET'})
        if (!response) {
            throw new Error("Cannot fetch download url.");
        }

        return response.url;
    }

    static async getFiles(): Promise<FileListItem[]> {
        const response = await apiClient<FileListItem[]>(endpoints.files.getFiles, {method: 'GET'});
        if (!response) {
            throw new Error("Cannot fetch files.");
        }

        return response;
    }

    static async uploadToS3(url: string, file: File): Promise<void> {
        await rawClient(url, {
            method: 'PUT',
            headers: {
                "Content-Type": file.type || "application/octet-stream",
            },
            body: file,
            credentials: 'omit'
        })
    }

    static async downloadFile(file: FileListItem): Promise<void> {
        const downloadUrl = await this.requestDownloadUrl(file.id);
        const response = await rawClient(downloadUrl, {method: 'GET', credentials: 'omit'});
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = file.fileName;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);

    }

    static async completeFileUpload(fileId: string): Promise<void> {
        await apiClient<void>(endpoints.files.completeUpload(fileId), {method: 'POST', body: JSON.stringify({fileId})});
    }

    static async getFileStats(): Promise<FileStats> {
        const response = await apiClient<FileStats>(endpoints.files.getStats, {method: 'GET'});
        if (!response)
            throw new Error("Cannot get file stats");

        return response;
    }
}