import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { UserRole } from "@prisma/client";
import { env } from "@/lib/env";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/security";

const COOKIE_NAME = "ethertickets_session";

type SessionPayload = {
  sub: string;
  role: UserRole;
  organizationId?: string;
  email: string;
  name: string;
};

function getSecret() {
  return new TextEncoder().encode(env.JWT_SECRET);
}

export async function authenticate(email: string, password: string) {
  const user = await db.user.findUnique({
    where: { email: email.toLowerCase() }
  });

  if (!user) {
    return null;
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  return user;
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({
    role: payload.role,
    organizationId: payload.organizationId,
    email: payload.email,
    name: payload.name
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      userId: payload.sub as string,
      role: payload.role as UserRole,
      organizationId: payload.organizationId as string | undefined,
      email: payload.email as string,
      name: payload.name as string
    };
  } catch {
    return null;
  }
}

export async function requireSession(roles?: UserRole[]) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  if (roles && !roles.includes(session.role)) {
    redirect("/");
  }

  return session;
}

export async function requireApiSession(roles?: UserRole[]) {
  const session = await getSession();
  if (!session) {
    throw new Error("No autenticado");
  }

  if (roles && !roles.includes(session.role)) {
    throw new Error("No autorizado");
  }

  return session;
}
