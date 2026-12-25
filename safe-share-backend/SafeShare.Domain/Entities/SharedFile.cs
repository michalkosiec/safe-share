namespace SafeShare.Domain.Entities;

public enum SharedFileStatus
{
    Pending,
    Available
}

public class SharedFile
{
    public Guid Id { get; private set; }
    public Guid OwnerId  { get; private set; }
    
    public string FileName { get; set; }

    public string FileExtension { get; set; }
    
    public string ContentType { get; set; }
    
    public long Size { get; set; }

    public DateTimeOffset? UploadedAt { get; private set; }
    
    public SharedFileStatus Status { get; set; }
    
    private SharedFile() {}

    public SharedFile(Guid ownerId, string fileName, string fileExtension, string contentType, long size)
    {
        Id = Guid.NewGuid();
        OwnerId = ownerId;
        FileName = fileName;
        FileExtension = fileExtension;
        ContentType = contentType;
        Size = size;
        Status = SharedFileStatus.Pending;
    }

    public void MarkAsAvailable(DateTimeOffset uploadedAt)
    {
        Status = SharedFileStatus.Available;
        UploadedAt = uploadedAt;
    }
}