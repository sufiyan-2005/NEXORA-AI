import { cert, getApps, initializeApp } from "firebase-admin/app";

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!raw) {
    throw new Error("Missing FIREBASE_SERVICE_ACCOUNT environment variable");
  }

  const parsed = JSON.parse(raw);
  if (parsed.private_key) {
    parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
  }
  return parsed;
}

const serviceAccount = loadServiceAccount();

export const app =
  getApps()[0] ||
  initializeApp({
    credential: cert(serviceAccount),
  });