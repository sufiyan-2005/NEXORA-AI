
import {
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();

  if (!raw) {
    throw new Error(
      "Missing FIREBASE_SERVICE_ACCOUNT environment variable"
    );
  }

  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT contains invalid JSON"
    );
  }

  // Handle nested JSON string
  if (typeof parsed === "string") {
    parsed = JSON.parse(parsed);
  }

  // Handle nested Secrets Manager key/value format
  if (parsed.FIREBASE_SERVICE_ACCOUNT) {
    const nested = parsed.FIREBASE_SERVICE_ACCOUNT;

    parsed =
      typeof nested === "string"
        ? JSON.parse(nested)
        : nested;
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    typeof parsed.project_id !== "string"
  ) {
    throw new Error(
      "Invalid Firebase service account: project_id missing"
    );
  }

  if (
    typeof parsed.private_key !== "string" ||
    typeof parsed.client_email !== "string"
  ) {
    throw new Error(
      "Invalid Firebase service account credentials"
    );
  }

  parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");

  return parsed;
}

const serviceAccount = loadServiceAccount();

export const app =
  getApps()[0] ||
  initializeApp({
    credential: cert(serviceAccount),
  });
