import {useCallback, useState} from "react";
import {FileService} from "../api/file.service.ts";
import type {FileStats} from "../../../types/api.ts";

export const useFileUpload = () => {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const uploadFile = async (file: File): Promise<void> => {
        setIsUploading(true);
        setError(null);

        try {
            const extensionSeparator = file.name.lastIndexOf(".");
            const fileExtension = extensionSeparator > 0 ? file.name.slice(extensionSeparator + 1) : "";
            const response = await FileService.requestUploadUrl(file.name, fileExtension, file.type || "application/octet-stream", file.size);

            await FileService.uploadToS3(response.url, file);
            await FileService.completeFileUpload(response.id);
        } catch (err) {
            const uploadError = err instanceof Error ? err : new Error("Unknown error occurred while uploading file");

            setError(uploadError);
            throw uploadError
        } finally {
            setIsUploading(false);
        }
    }
    return {uploadFile, isUploading, error};
}

export const useFileStats = () => {
    const [stats, setStats] = useState<FileStats | null>(null);
    const getStats = useCallback(async () => {
        try {
            const response = await FileService.getFileStats();
            setStats(response);
        } catch (err) {
            console.error(err);
        }
    }, []);

    return {stats, getStats};
}