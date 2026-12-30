import { randomBytes, createHash } from "node:crypto";
import { prisma } from "../prisma";
import type { Permission } from "./permissions";

export const SESSION_COOKIE = "wp_session";

export const SESSION_DURATION = 60 * 60 * 8;

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
  db: Pick<typeof prisma, "session"> = prisma,
) {
  const token = randomBytes(32).toString("hex");

  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);

  await db.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function getSession(
  token?: string,
  db: Pick<typeof prisma, "session"> = prisma,
) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const session = await db.session.findUnique({
    where: {
      tokenHash: hashToken(token),
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          permissions: {
            select: {
              permission: true,
            },
          },
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
    return null;
  }

  return session;
}

export async function deleteSession(token: string) {
  await prisma.session.deleteMany({
    where: {
      tokenHash: hashToken(token),
    },
  });
}

export function hasPermission(
  user: NonNullable<Awaited<ReturnType<typeof getSession>>>["user"],
  permission: Permission,
) {
  if (!user.isActive || user.mustChangePassword) {
    return false;
  }

  if (user.role === "tech") {
    return true;
  }

  return user.permissions.some((item) => item.permission === permission);
}

export function isSameOrigin(request: Request) {
  const expectedOrigin =
    process.env.APP_ORIGIN ??
    (process.env.NODE_ENV !== "production" ? new URL(request.url).origin : "");

  return Boolean(
    expectedOrigin && request.headers.get("origin") === expectedOrigin,
  );
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
