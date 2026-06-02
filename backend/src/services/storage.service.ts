import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "../config/env.js";

const s3 = new S3Client({
  region: env.S3_REGION,
  endpoint: env.S3_ENDPOINT,
  forcePathStyle: Boolean(env.S3_ENDPOINT),
  credentials: env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY
    ? { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY }
    : undefined
});

export async function uploadObject(input: {
  key: string;
  body: Buffer;
  contentType: string;
}) {
  await s3.send(new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: input.key,
    Body: input.body,
    ContentType: input.contentType
  }));

  return {
    provider: "s3",
    bucket: env.S3_BUCKET,
    key: input.key,
    url: `s3://${env.S3_BUCKET}/${input.key}`
  };
}

export async function createUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({ Bucket: env.S3_BUCKET, Key: key, ContentType: contentType });
  return getSignedUrl(s3, command, { expiresIn: 900 });
}
