import "server-only";
import { createHash } from "node:crypto";
import { getServerEnv } from "@/config/env";

export interface CloudinaryUploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

/**
 * Generates a signed upload payload strictly for APPROVED PUBLIC article images.
 * Never use Cloudinary for girl submissions or case attachments (LIMITS.md).
 */
export function signPublicArticleImageUpload(
  folder = "daily-notes-public-articles",
  nowSeconds: number = Math.floor(Date.now() / 1000),
): CloudinaryUploadSignature {
  const env = getServerEnv();
  const paramsToSign = `folder=${folder}&timestamp=${nowSeconds}${env.CLOUDINARY_API_SECRET}`;
  const signature = createHash("sha1").update(paramsToSign).digest("hex");

  return {
    cloudName: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp: nowSeconds,
    folder,
    signature,
  };
}
