namespace SafeShare.Application.Features.Files.GenerateUploadUrl;

public record GenerateUploadUrlCommand(string FileName, string FileExtension, string ContentType, long Size, Guid UserId);