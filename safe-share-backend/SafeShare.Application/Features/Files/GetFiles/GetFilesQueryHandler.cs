using SafeShare.Application.Features.Files.DTOs;
using SafeShare.Domain.Entities;
using SafeShare.Domain.Repositories;

namespace SafeShare.Application.Features.Files.GetFiles;

public class GetFilesQueryHandler(ISharedFileRepository repo)
{
    public async Task<IEnumerable<FileListItemResponse>> HandleAsync(
        GetFilesQuery query,
        CancellationToken cancellationToken)
    {
        var files = await repo.GetAllAsync(query.UserId, cancellationToken);

        return files
            .Where(file => file.Status == SharedFileStatus.Available)
            .OrderByDescending(file => file.UploadedAt)
            .Select(file => new FileListItemResponse(
                file.Id,
                file.FileName,
                file.FileExtension,
                file.ContentType,
                file.Size,
                file.UploadedAt));
    }
}
