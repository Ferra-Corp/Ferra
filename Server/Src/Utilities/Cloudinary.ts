import crypto from "node:crypto";
import {
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
} from "../Config/Env";
import { ServiceError } from "./Http";
import { Warning } from "./Logger";

function requireCredentials(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET)
    throw new ServiceError("Cloudinary is not configured", 500);

  return {
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY,
    apiSecret: CLOUDINARY_API_SECRET,
  };
}

type ParsedCloudinaryUrl = {
  cloudName: string;
  resourceType: "image" | "video" | "raw";
  publicId: string;
};

function parseCloudinaryUrl(url: string): ParsedCloudinaryUrl | null {
  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol != "https:" || parsed.hostname != "res.cloudinary.com")
    return null;

  const segments = parsed.pathname.split("/").filter(Boolean);

  if (segments.length < 4 || segments[2] != "upload") return null;

  const [cloudName, resourceType] = segments;

  if (
    resourceType != "image" &&
    resourceType != "video" &&
    resourceType != "raw"
  )
    return null;

  let rest = segments.slice(3);

  if (rest[0] && /^v\d+$/.test(rest[0])) rest = rest.slice(1);

  if (rest.length == 0) return null;

  const lastSegment = rest[rest.length - 1],
    lastWithoutExt = lastSegment.replace(/\.[a-zA-Z0-9]+$/, "");

  const publicId = [...rest.slice(0, -1), lastWithoutExt].join("/");

  return { cloudName, resourceType, publicId };
}

// Confirms document_url both looks like our own Cloudinary account's URL AND that the asset genuinely exists there, via a server-to-server Admin API lookup.
// `expectedAssetFolder`, when given, also requires the asset to live in that exact Cloudinary asset folder (e.g. "ferra/testimonials") — not just anywhere in the account.
export async function verifyCloudinaryAsset(
  url: string,
  expectedAssetFolder?: string,
): Promise<boolean> {
  const { cloudName, apiKey, apiSecret } = requireCredentials();

  const parsed = parseCloudinaryUrl(url);

  if (!parsed || parsed.cloudName != cloudName) return false;

  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64"),
    adminUrl = `https://api.cloudinary.com/v1_1/${cloudName}/resources/${parsed.resourceType}/upload/${parsed.publicId}`;

  const response = await fetch(adminUrl, {
    headers: { Authorization: `Basic ${auth}` },
  });

  if (!response.ok) return false;
  if (!expectedAssetFolder) return true;

  const data = await response.json();

  return data?.asset_folder === expectedAssetFolder;
}

// Best-effort cleanup: never throws, since a failed cleanup shouldn't fail the document write that triggered it.
export async function destroyCloudinaryAsset(url: string): Promise<boolean> {
  try {
    const { cloudName, apiKey, apiSecret } = requireCredentials();

    const parsed = parseCloudinaryUrl(url);

    if (!parsed || parsed.cloudName != cloudName) return false;

    const timestamp = Math.floor(Date.now() / 1000),
      paramsToSign = `public_id=${parsed.publicId}&timestamp=${timestamp}`,
      signature = crypto
        .createHash("sha1")
        .update(paramsToSign + apiSecret)
        .digest("hex");

    const form = new FormData();

    form.append("public_id", parsed.publicId);
    form.append("timestamp", String(timestamp));
    form.append("api_key", apiKey);
    form.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${parsed.resourceType}/destroy`,
      { method: "POST", body: form },
    );

    if (!response.ok) {
      Warning(`Failed to destroy Cloudinary asset ${parsed.publicId}`);
      return false;
    }

    return true;
  } catch (error) {
    Warning(`Failed to destroy Cloudinary asset: ${(error as Error).message}`);
    return false;
  }
}
