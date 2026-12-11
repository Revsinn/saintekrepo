import { SignJWT, jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "fst_repo_session";

export type UserRole = "ADMIN" | "USER";

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
}

const DEFAULT_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export function getSessionDurationSeconds(): number {
  const parsed = Number(process.env.JWT_EXPIRES_IN_SECONDS);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return DEFAULT_EXPIRES_IN_SECONDS;
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Environment variable JWT_SECRET wajib diisi pada mode production.");
    }
    return new TextEncoder().encode("dev-only-fallback-fst-repository-secret-32chars");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const durationSeconds = getSessionDurationSeconds();
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${durationSeconds}s`)
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "ADMIN" && payload.role !== "USER")
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function buildSessionCookieOptions(maxAge = getSessionDurationSeconds()) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
