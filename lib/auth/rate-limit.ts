import { prisma } from "../prisma";
import { hashToken } from "./session";

export async function allowLoginAttempt(email: string) {
  const windowMs = 15 * 60 * 1000;

  const windowStart = new Date(
    Math.floor(Date.now() / windowMs) * windowMs
  );

  const limits = [
    { key: `email:${hashToken(email)}`, max: 10 },
    { key: "login:global", max: 150 },
  ];

  for (const limit of limits) {
    const attempt = await prisma.loginAttempt.upsert({
      where: {
        key_windowStart: {
          key: limit.key,
          windowStart,
        },
      },
      create: {
        key: limit.key,
        windowStart,
        count: 1,
      },
      update: {
        count: {
          increment: 1,
        },
      },
    });

    if (attempt.count > limit.max) {
      return false;
    }
  }

  return true;
}