import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { fromIni } from "@aws-sdk/credential-providers";

export async function fetchStateFile(
  profile: string,
  bucket: string,
  key: string,
  region?: string | null,
): Promise<string> {
  const client = new S3Client({
    region: region || process.env.AWS_REGION || "us-east-1",
    credentials: fromIni({ profile }),
  });

  const response = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: key }),
  );

  if (!response.Body) {
    throw new Error("Empty response body from S3");
  }

  return await response.Body.transformToString("utf-8");
}

export function mapAwsError(err: unknown): { error: string; hint?: string } {
  if (err instanceof Error) {
    const name = err.name;
    if (
      name === "CredentialsProviderError" ||
      name === "ExpiredTokenException" ||
      name === "TokenRefreshRequired" ||
      err.message.includes("SSO")
    ) {
      const profile = (err as unknown as Record<string, string>)["profile"] ?? "your-profile";
      return {
        error: `AWS authentication failed.`,
        hint: `Run: aws sso login --profile ${profile}`,
      };
    }
    if (name === "NoSuchBucket") {
      return { error: "S3 bucket not found.", hint: "Verify the bucket name and region." };
    }
    if (name === "NoSuchKey") {
      return { error: "State file key not found in bucket.", hint: "Verify the S3 key path." };
    }
    if (name === "AccessDenied" || name === "Forbidden") {
      return {
        error: "Access denied to S3 object.",
        hint: "Check IAM permissions for the AWS profile.",
      };
    }
    if (name === "NetworkingError" || name === "TimeoutError") {
      return { error: "Network error fetching state file.", hint: "Check connectivity and try again." };
    }
    return { error: err.message };
  }
  return { error: "Unknown error fetching state file." };
}
