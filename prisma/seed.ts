import "dotenv/config";

import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/auth/password";
import { ALL_PERMISSIONS } from "../lib/auth/permissions";

async function main() {
  const databaseUrl = new URL(process.env.DATABASE_URL ?? "");

  if (
    process.env.NODE_ENV === "production" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(databaseUrl.hostname)
  ) {
    throw new Error("This seeder is for local development only");
  }

  const techPassword = process.env.SEED_TECH_PASSWORD;
  const masterPassword = process.env.SEED_MASTER_PASSWORD;

  if (!techPassword || !masterPassword) {
    throw new Error("Seed passwords are required");
  }

  const accounts = [
    {
      email: "tech@tech.com",
      name: "TECH",
      role: "tech" as const,
      password: techPassword,
    },
    {
      email: "master@master.com",
      name: "MASTER",
      role: "master" as const,
      password: masterPassword,
    },
  ];

  for (const account of accounts) {
    const existing = await prisma.user.findUnique({
      where: { email: account.email },
    });

    if (existing) {
      console.log(`${account.email} already exists. Skipped.`);
      continue;
    }

    await prisma.user.create({
      data: {
        email: account.email,
        name: account.name,
        role: account.role,
        passwordHash: await hashPassword(account.password),
        isActive: true,
        mustChangePassword: true,

        permissions: {
          create: ALL_PERMISSIONS.map((permission) => ({
            permission,
          })),
        },
      },
    });

    console.log(`${account.email} created successfully.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });