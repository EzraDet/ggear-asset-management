import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const SESSION_COOKIE_NAME = "ggear_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours

const loginSchema = z.object({
  email: z.string().trim().email("សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ។"),
  password: z.string().min(1, "សូមបញ្ចូលលេខសម្ងាត់។"),
});

function getSigningSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "dev-only-ggear-session-secret-change-in-production"
  );
}

function signSessionPayload(payloadBase64Url: string): string {
  const signature = createHmac("sha256", getSigningSecret())
    .update(payloadBase64Url)
    .digest("base64url");

  return `${payloadBase64Url}.${signature}`;
}

function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export async function POST(request: NextRequest) {
  const rawBody = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "អ៊ីមែល ឬលេខសម្ងាត់មិនត្រឹមត្រូវ។",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  // Optional env-based credential check for local/staging demos.
  // Replace with Supabase Auth / DB verification when wiring real auth.
  const configuredEmail = process.env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.DEMO_ADMIN_PASSWORD;

  if (configuredEmail && configuredPassword) {
    const isValid =
      normalizedEmail === configuredEmail && password === configuredPassword;
    if (!isValid) {
      return NextResponse.json(
        { ok: false, error: "អ៊ីមែល ឬលេខសម្ងាត់មិនត្រឹមត្រូវ។" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  const now = Date.now();
  const payload = {
    email: normalizedEmail,
    role: "admin",
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS * 1000,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signedCookieValue = signSessionPayload(encodedPayload);

  const response = NextResponse.json(
    {
      ok: true,
      user: {
        email: payload.email,
        role: payload.role,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(SESSION_COOKIE_NAME, signedCookieValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttpsRequest(request),
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}