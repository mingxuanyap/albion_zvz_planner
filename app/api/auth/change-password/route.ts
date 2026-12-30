import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import {
  hashPassword,
  verifyPassword,
} from "../../../../lib/auth/password";
import { allowLoginAttempt } from "../../../../lib/auth/rate-limit";
import {
  getSession,
  isSameOrigin,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "../../../../lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { status: false, message: "Forbidden" },
      { status: 403 }
    );
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await getSession(token);

  if (!session) {
    return NextResponse.json(
      { status: false, message: "Unauthenticated" },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);

  if (
    typeof body?.currentPassword !== "string" ||
    typeof body?.newPassword !== "string" ||
    body.currentPassword.length > 256 ||
    body.newPassword.length > 256 ||
    Array.from(body.newPassword).length < 15 ||
    body.currentPassword === body.newPassword
  ) {
    return NextResponse.json(
      {
        status: false,
        message: "新密码至少需要 15 个字符，且不能与旧密码相同",
      },
      { status: 422 }
    );
  }

  if (!(await allowLoginAttempt(`change:${session.user.email}`))) {
    return NextResponse.json(
      { status: false, message: "Too many attempts" },
      { status: 429 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (
    !user ||
    !user.isActive ||
    !(await verifyPassword(body.currentPassword, user.passwordHash))
  ) {
    return NextResponse.json(
      { status: false, message: "Current password is incorrect" },
      { status: 422 }
    );
  }

  const passwordHash = await hashPassword(body.newPassword);

  const changed = await prisma.$transaction(async (tx) => {
    const result = await tx.user.updateMany({
      where: {
        id: user.id,
        passwordHash: user.passwordHash,
        isActive: true,
      },
      data: {
        passwordHash,
        mustChangePassword: false,
      },
    });

    if (result.count !== 1) return false;

    await tx.session.deleteMany({
      where: { userId: user.id },
    });

    return true;
  });

  if (!changed) {
    return NextResponse.json(
      { status: false, message: "Please login again" },
      { status: 409 }
    );
  }

  const response = NextResponse.json({
    status: true,
    message: "Password changed successfully",
  });

  response.cookies.set(SESSION_COOKIE, "", {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });

  return response;
}