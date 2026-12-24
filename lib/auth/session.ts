import { cookies } from "next/headers";
import { verifySession, type SessionPayload } from "@/lib/auth/jwt";

const SESSION_COOKIE_NAME = "ggear_session";

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) return null;

  return await verifySession(token);
}

export async function requireSessionUser(): Promise<SessionPayload> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}