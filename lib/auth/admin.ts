import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../prisma";
import {
  getSession,
  hasPermission,
  SESSION_COOKIE,
} from "./session";
import type { Permission } from "./permissions";

export class AdminError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export type AdminActor = NonNullable<
  Awaited<ReturnType<typeof getSession>>
>["user"];

export async function requirePermission(
  request: NextRequest,
  permission: Permission,
  db: Pick<typeof prisma, "session"> = prisma
) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await getSession(token, db);

  if (!session) {
    throw new AdminError(401, "Unauthenticated");
  }

  if (!hasPermission(session.user, permission)) {
    throw new AdminError(403, "Permission denied");
  }

  return session.user;
}

type TargetUser = {
  id: string;
  role: "tech" | "master" | "staff";
  permissions: { permission: string }[];
};

export function canManageUser(
  actor: AdminActor,
  target: TargetUser
) {
  if (actor.id === target.id) return false;
  if (target.role === "tech") return false;

  if (actor.role === "tech") return true;

  if (target.role === "master") return false;

  return target.permissions.every((item) =>
    actor.permissions.some(
      (permission) => permission.permission === item.permission
    )
  );
}

export function adminErrorResponse(error: unknown) {
  if (error instanceof AdminError) {
    return NextResponse.json(
      {
        status: false,
        message: error.message,
      },
      { status: error.status }
    );
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { status: false, message: "Email already exists" },
        { status: 409 }
      );
    }

    if (error.code === "P2034") {
      return NextResponse.json(
        { status: false, message: "Data changed. Please retry." },
        { status: 409 }
      );
    }
  }

  console.error("Admin API error:", error);

  return NextResponse.json(
    { status: false, message: "Internal server error" },
    { status: 500 }
  );
}