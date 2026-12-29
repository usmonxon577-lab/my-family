import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const SESSION_COOKIE_NAME = "mf_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const MAX_LOGIN_KEYS = 10;
export const MIN_NUMERIC_KEY_LENGTH = 4;
export const MAX_NUMERIC_KEY_LENGTH = 16;

let cachedSecret: string | null = null;

function getSessionSecret(): string {
  const envSecret = process.env.MF_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }

  // Vercel: alohida kalit berilmasa, maxfiy baza tokenidan hosil qilinadi
  if (process.env.VERCEL) {
    const token = process.env.TURSO_AUTH_TOKEN?.trim();
    if (!token) {
      throw new Error("Vercel’da TURSO_AUTH_TOKEN sozlanmagan.");
    }
    return createHmac("sha256", token).update("mf-session-secret").digest("hex");
  }

  if (cachedSecret) {
    return cachedSecret;
  }

  const secretDir = path.join(process.cwd(), "data");
  const secretPath = path.join(secretDir, ".session-secret");

  try {
    const existing = fs.readFileSync(secretPath, "utf8").trim();
    if (existing.length >= 32) {
      cachedSecret = existing;
      return existing;
    }
  } catch {
    // Secret does not exist yet
  }

  const generated = randomBytes(32).toString("hex");
  try {
    fs.mkdirSync(secretDir, { recursive: true });
    fs.writeFileSync(secretPath, generated, { encoding: "utf8", mode: 0o600 });
  } catch {
    // In-memory secret remains active for current process
  }

  cachedSecret = generated;
  return generated;
}

export function hashPasscode(passcode: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(passcode, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasscode(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }

  try {
    const derived = scryptSync(passcode, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizeNumericLoginKey(raw: string): string | null {
  const cleaned = raw.trim();
  if (
    cleaned.length < MIN_NUMERIC_KEY_LENGTH ||
    cleaned.length > MAX_NUMERIC_KEY_LENGTH ||
    !/^\d+$/.test(cleaned)
  ) {
    return null;
  }
  return cleaned;
}

export function createNumericKeyFingerprint(digits: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(`login-key:${digits}`)
    .digest("hex");
}

export function maskNumericKey(digits: string): string {
  const visibleTail = digits.slice(-2);
  return `${"•".repeat(Math.max(4, digits.length - 2))}${visibleTail}`;
}

export function generateRandomNumericKey(length = 6): string {
  const safeLength = Math.max(
    MIN_NUMERIC_KEY_LENGTH,
    Math.min(MAX_NUMERIC_KEY_LENGTH, length)
  );
  return String(randomInt(0, 10 ** safeLength)).padStart(safeLength, "0");
}

function signPayload(payload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
}

export function createSignedSessionCookieValue(
  sessionId: string,
  rawToken: string
): string {
  const payload = `${sessionId}.${rawToken}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function parseSignedSessionCookieValue(
  cookieValue: string | undefined
): { sessionId: string; rawToken: string } | null {
  if (!cookieValue) {
    return null;
  }

  const parts = cookieValue.split(".");
  if (parts.length !== 3) {
    return null;
  }

  const [sessionId, rawToken, providedSig] = parts;
  if (!sessionId || !rawToken || !providedSig) {
    return null;
  }

  const expectedSig = signPayload(`${sessionId}.${rawToken}`);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  return { sessionId, rawToken };
}
