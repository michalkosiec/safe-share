using Amazon.S3;
using Amazon.S3.Model;
using Amazon.S3.Util;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace SafeShare.Infrastructure.Storage;

public static class StorageInitializer
{
    private const int MaxAttempts = 10;
    private static readonly TimeSpan RetryDelay = TimeSpan.FromSeconds(2);

    public static async Task InitializeAsync(this IServiceProvider serviceProvider, CancellationToken cancellationToken = default)
    {
        using var scope = serviceProvider.CreateScope();
        var s3Client = scope.ServiceProvider.GetRequiredKeyedService<IAmazonS3>(S3ClientKeys.Internal);
        var options = scope.ServiceProvider.GetRequiredService<IOptions<S3StorageOptions>>().Value;

        for (var attempt = 1; attempt <= MaxAttempts; attempt++)
        {
            try
            {
                var bucketExists = await AmazonS3Util.DoesS3BucketExistV2Async(
                    s3Client,
                    options.BucketName);

                if (!bucketExists)
                {
                    await s3Client.PutBucketAsync(
                        new PutBucketRequest { BucketName = options.BucketName },
                        cancellationToken);
                    Console.WriteLine($"[Infrastructure] Bucket {options.BucketName} was successfully created.");
                }

                return;
            }
            catch (Exception ex) when (attempt < MaxAttempts)
            {
                Console.WriteLine(
                    $"[Infrastructure] Bucket initialization attempt {attempt}/{MaxAttempts} failed: {ex.Message}. Retrying...");
                await Task.Delay(RetryDelay, cancellationToken);
            }
        }

        throw new InvalidOperationException(
            $"Unable to initialize the storage bucket '{options.BucketName}' after {MaxAttempts} attempts.");
    }
}