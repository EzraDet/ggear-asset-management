import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "ggear_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;

export interface SessionPayload {
  email: string;
  role: string;
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "dev-only-ggear-session-secret-change-in-production"
  );
}

export function createSessionCookieValue(input: {
  email: string;
  role: string;
}): { value: string; payload: SessionPayload } {
  const now = Date.now();
  const payload: SessionPayload = {
    email: input.email,
    role: input.role,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS * 1000,
  };

  const payloadBase64Url = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = createHmac("sha256", getSigningSecret())
    .update(payloadBase64Url)
    .digest("base64url");

  return { value: `${payloadBase64Url}.${signature}`, payload };
}

export function verifySessionCookie(
  token: string | undefined,
): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadBase64Url, providedSig] = parts;
  if (!payloadBase64Url || !providedSig) return null;

  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(payloadBase64Url)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadBase64Url, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (typeof parsed.exp !== "number" || Date.now() >= parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}