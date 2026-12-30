import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { hasPermission, isSameOrigin } from "@/lib/auth/session";
import {
  ALL_PERMISSIONS,
  PERMISSIONS,
  type Permission,
} from "@/lib/auth/permissions";
import {
  AdminError,
  requirePermission,
  canManageUser,
  adminErrorResponse,
} from "@/lib/auth/admin";

export const runtime = "nodejs";

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  mustChangePassword: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  permissions: {
    select: {
      permission: true,
    },
  },
} as const;

async function readBody(request: NextRequest) {
  if (!isSameOrigin(request)) {
    throw new AdminError(403, "Forbidden");
  }

  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AdminError(422, "Invalid request");
  }

  return body as Record<string, unknown>;
}

function validatePassword(value: unknown) {
  if (
    typeof value !== "string" ||
    Array.from(value).length < 15 ||
    value.length > 256
  ) {
    throw new AdminError(422, "Password must contain at least 15 characters");
  }

  return value;
}

function validateProfile(body: Record<string, unknown>): {
  email: string;
  name: string;
  role: "master" | "staff";
} {
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  const name = typeof body.name === "string" ? body.name.trim() : "";

  const role = body.role;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new AdminError(422, "Invalid email address");
  }

  if (!name || name.length > 80) {
    throw new AdminError(422, "Invalid account name");
  }

  if (role !== "master" && role !== "staff") {
    throw new AdminError(422, "Invalid account role");
  }

  return { email, name, role };
}

export async function GET(request: NextRequest) {
  try {
    const mode = request.nextUrl.searchParams.get("mode");

    const actor = await requirePermission(
      request,
      mode === "permissions" ? "permissions.view" : "accounts.view",
    );

    const users = await prisma.user.findMany({
      select: USER_SELECT,
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json(
      {
        status: true,
        message: "Success",

        data: users.map((user) => {
          const manageable = canManageUser(actor, user);

          return {
            ...user,

            permissions: hasPermission(actor, "permissions.view")
              ? user.permissions.map((item) => item.permission)
              : undefined,

            canEdit: manageable && hasPermission(actor, "accounts.update"),

            canDelete: manageable && hasPermission(actor, "accounts.delete"),

            canSetPermissions:
              manageable && hasPermission(actor, "permissions.update"),
          };
        }),

        canCreate: hasPermission(actor, "accounts.create"),

        permissionGroups: hasPermission(actor, "permissions.view")
          ? PERMISSIONS
          : undefined,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await readBody(request);

    const profile = validateProfile(body);
    const password = validatePassword(body.password);

    const user = await prisma.$transaction(
      async (tx) => {
        const actor = await requirePermission(request, "accounts.create", tx);

        if (profile.role === "master" && actor.role !== "tech") {
          throw new AdminError(403, "Permission denied");
        }

        return tx.user.create({
          data: {
            ...profile,
            passwordHash: await hashPassword(password),
            isActive: true,
            mustChangePassword: true,
          },
          select: USER_SELECT,
        });
      },
      {
        isolationLevel: "Serializable",
        timeout: 10000,
      },
    );

    return NextResponse.json(
      {
        status: true,
        message: "Account created successfully",
        data: user,
      },
      { status: 201 },
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await readBody(request);

    if (typeof body.id !== "string") {
      throw new AdminError(422, "Account ID is required");
    }

    const userId = body.id;
    const action = body.action;

    if (
      action !== "profile" &&
      action !== "reset_password" &&
      action !== "permissions"
    ) {
      throw new AdminError(422, "Invalid action");
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const actor = await requirePermission(
          request,
          action === "permissions" ? "permissions.update" : "accounts.update",
          tx,
        );

        const target = await tx.user.findUnique({
          where: { id: userId },
          select: USER_SELECT,
        });

        if (!target) {
          throw new AdminError(404, "Account not found");
        }

        if (!canManageUser(actor, target)) {
          throw new AdminError(403, "You cannot manage this account");
        }

        // 修改账号资料
        if (action === "profile") {
          const profile = validateProfile(body);

          if (profile.role === "master" && actor.role !== "tech") {
            throw new AdminError(403, "Permission denied");
          }

          if (typeof body.isActive !== "boolean") {
            throw new AdminError(422, "Invalid account status");
          }

          await tx.user.update({
            where: { id: userId },
            data: {
              ...profile,
              isActive: body.isActive,
            },
          });
        }

        // 重置密码
        if (action === "reset_password") {
          const password = validatePassword(body.password);

          await tx.user.update({
            where: { id: userId },
            data: {
              passwordHash: await hashPassword(password),
              mustChangePassword: true,
            },
          });
        }

        // 保存权限
        if (action === "permissions") {
          if (!Array.isArray(body.permissions)) {
            throw new AdminError(422, "Invalid permissions");
          }

          const selected = [...new Set(body.permissions)];

          const valid = selected.every(
            (permission) =>
              typeof permission === "string" &&
              ALL_PERMISSIONS.includes(permission as Permission),
          );

          if (!valid) {
            throw new AdminError(422, "Unknown permission");
          }

          const allowed = selected.every((permission) =>
            hasPermission(actor, permission as Permission),
          );

          if (!allowed) {
            throw new AdminError(
              403,
              "You cannot grant permissions you do not own",
            );
          }

          await tx.userPermission.deleteMany({
            where: { userId },
          });

          if (selected.length > 0) {
            await tx.userPermission.createMany({
              data: selected.map((permission) => ({
                userId,
                permission: permission as string,
              })),
            });
          }
        }

        // 清除被修改账号之前的登录状态
        await tx.session.deleteMany({
          where: { userId },
        });

        return tx.user.findUnique({
          where: { id: userId },
          select: USER_SELECT,
        });
      },
      {
        isolationLevel: "Serializable",
        timeout: 10000,
      },
    );

    return NextResponse.json({
      status: true,
      message: "Account updated successfully",
      data: result,
    });
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await readBody(request);

    if (typeof body.id !== "string") {
      throw new AdminError(422, "Account ID is required");
    }

    const userId = body.id;

    await prisma.$transaction(
      async (tx) => {
        const actor = await requirePermission(request, "accounts.delete", tx);

        const target = await tx.user.findUnique({
          where: { id: userId },
          select: USER_SELECT,
        });

        if (!target) {
          throw new AdminError(404, "Account not found");
        }

        if (!canManageUser(actor, target)) {
          throw new AdminError(403, "You cannot delete this account");
        }

        await tx.user.delete({
          where: { id: userId },
        });
      },
      {
        isolationLevel: "Serializable",
        timeout: 10000,
      },
    );

    return NextResponse.json({
      status: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
