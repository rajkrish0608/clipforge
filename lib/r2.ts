import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const r2Client = process.env.CLOUDFLARE_R2_ENDPOINT
    ? new S3Client({
        region: "auto",
        endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
        credentials: {
            accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
            secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
        },
    })
    : null;

const BUCKET = process.env.CLOUDFLARE_R2_BUCKET ?? "clipforge-assets";

export async function uploadToR2(
    key: string,
    body: Buffer | Uint8Array,
    contentType: string
): Promise<string> {
    if (!r2Client) throw new Error("R2 not configured");

    await r2Client.send(
        new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType })
    );

    return `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${key}`;
}

export async function getSignedDownloadUrl(
    key: string,
    expiresIn = 3600
): Promise<string> {
    if (!r2Client) throw new Error("R2 not configured");

    return getSignedUrl(
        r2Client,
        new GetObjectCommand({ Bucket: BUCKET, Key: key }),
        { expiresIn }
    );
}

export async function deleteFromR2(key: string): Promise<void> {
    if (!r2Client) throw new Error("R2 not configured");
    await r2Client.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

export function isR2Configured(): boolean {
    return !!r2Client;
}
