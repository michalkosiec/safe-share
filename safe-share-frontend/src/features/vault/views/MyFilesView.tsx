import {Download, File} from "lucide-react";
import {useEffect, useState} from "react";
import type {FileListItem} from "../../../types/api.ts";
import DashboardCard from "../components/DashboardCard.tsx";
import Sidebar from "../components/Sidebar.tsx";
import {FileService} from "../api/file.service.ts";
import {formatFileSize} from "../utils/formatFileSize.ts";

function formatUploadDate(uploadedAt: string | null): string {
    if (!uploadedAt) {
        return "Upload date unavailable";
    }

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(uploadedAt));
}

export default function MyFilesView() {
    const [files, setFiles] = useState<FileListItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);

    useEffect(() => {
        FileService.getFiles()
            .then(setFiles)
            .catch((loadError: unknown) => {
                setError(loadError instanceof Error ? loadError.message : "Could not load files.");
            })
            .finally(() => setIsLoading(false));
    }, []);

    const handleDownload = async (file: FileListItem) => {
        setError(null);
        setDownloadingFileId(file.id);
        try {
            await FileService.downloadFile(file);
        } catch (downloadError) {
            setError(downloadError instanceof Error ? downloadError.message : "Could not download file.");
        } finally {
            setDownloadingFileId(null);
        }
    };

    return (
        <main className="h-full w-full overflow-y-auto p-8 pl-0 md:p-10 md:pl-0">
            <div className="grid min-h-full grid-cols-[280px_1fr] gap-6">
                <Sidebar />
                <section className="mx-auto w-4/5 min-w-0">
                    <DashboardCard className="flex h-full flex-col">
                        <header className="mb-6 flex items-center justify-between gap-4 border-b border-[#3a3a3a] pb-5">
                            <div>
                                <h1 className="text-2xl font-semibold text-white">My files</h1>
                                <p className="mt-1 text-sm text-gray-100">Your uploaded files, ready to download.</p>
                            </div>
                            {!isLoading && (
                                <span className="inline-flex h-8 shrink-0 items-center rounded-full border border-[#444] bg-[#303030] px-3 text-sm text-gray-100">
                                    {files.length} {files.length === 1 ? "file" : "files"}
                                </span>
                            )}
                        </header>

                        {error && <p role="alert" className="mb-4 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
                        {isLoading ? (
                            <p className="text-sm text-gray-100">Loading files...</p>
                        ) : files.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#555] bg-[#222] px-6 py-12 text-center">
                                <File className="mb-3 h-10 w-10 text-gray-100" aria-hidden="true" />
                                <p className="font-medium text-white">No files yet</p>
                                <p className="mt-1 text-sm text-gray-100">Files you upload will appear here, ready to download.</p>
                            </div>
                        ) : (
                            <ul className="space-y-4">
                                {files.map((file) => (
                                    <li key={file.id} className="flex min-h-24 items-center gap-5 rounded-xl border border-[#3a3a3a] bg-[#252525] p-5 transition-colors hover:bg-[#303030]">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#365578] bg-[#1e3a5f]">
                                            <File className="h-5 w-5 text-blue-400" aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-base font-medium text-white">{file.fileName}</p>
                                            <p className="mt-2 text-sm text-gray-100">
                                                {formatFileSize(file.size)} <span aria-hidden="true">·</span> {formatUploadDate(file.uploadedAt)}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDownload(file)}
                                            disabled={downloadingFileId !== null}
                                            aria-label={`Download ${file.fileName}`}
                                            className="flex shrink-0 items-center gap-2 rounded-lg border border-blue-400 bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
                                        >
                                            <Download className="h-4 w-4" aria-hidden="true" />
                                            {downloadingFileId === file.id ? "Downloading..." : "Download"}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </DashboardCard>
                </section>
            </div>
        </main>
    );
}
