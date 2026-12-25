namespace SafeShare.Application.Features.Files.DTOs;

public record FileListItemResponse(
    Guid Id,
    string FileName,
    string FileExtension,
    string ContentType,
    long Size,
    DateTimeOffset? UploadedAt);
