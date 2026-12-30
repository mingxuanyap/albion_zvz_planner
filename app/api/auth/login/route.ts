import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { verifyPassword } from "../../../../lib/auth/password";
import { allowLoginAttempt } from "../../../../lib/auth/rate-limit";
import {
  createSession,
  deleteSession,
  isSameOrigin,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "../../../../lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { status: false, message: "Forbidden" },
      { status: 403 },
    );
  }

  try {
    const body = await request.json().catch(() => null);

    if (typeof body?.email !== "string" || typeof body?.password !== "string") {
      return NextResponse.json(
        { status: false, message: "Email and password are required" },
        { status: 422 },
      );
    }

    const email = body.email.trim().toLowerCase();
    const password = body.password;

    if (!email || !password || email.length > 254 || password.length > 256) {
      return NextResponse.json(
        { status: false, message: "Invalid login information" },
        { status: 422 },
      );
    }

    if (!(await allowLoginAttempt(email))) {
      return NextResponse.json(
        {
          status: false,
          message: "Too many login attempts. Please try again later.",
        },
        { status: 429 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        permissions: {
          select: {
            permission: true,
          },
        },
      },
    });

    const dummyHash = `scrypt-v1:${"0".repeat(32)}:${"0".repeat(128)}`;

    const valid = await verifyPassword(
      password,
      user?.passwordHash ?? dummyHash,
    );

    if (!user || !user.isActive || !valid) {
      return NextResponse.json(
        {
          status: false,
          message: "Invalid email or password",
        },
        { status: 401 },
      );
    }

    const oldToken = request.cookies.get(SESSION_COOKIE)?.value;

    if (oldToken) {
      await deleteSession(oldToken);
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: {
          id: user.id,
          isActive: true,
          passwordHash: user.passwordHash,
        },
        data: {
          lastLoginAt: new Date(),
        },
      });

      if (updated.count !== 1) return null;

      return createSession(user.id, tx);
    });

    if (!result) {
      return NextResponse.json(
        { status: false, message: "Please login again" },
        { status: 401 },
      );
    }

    const { token, expiresAt } = result;

    const response = NextResponse.json(
      {
        status: true,
        message: "Login successful",
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
          permissions: user.permissions.map((item) => item.permission),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );

    response.cookies.set(SESSION_COOKIE, token, {
      ...SESSION_COOKIE_OPTIONS,
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    console.error("Login failed:", error);

    return NextResponse.json(
      {
        status: false,
        message: "Unable to login",
      },
      { status: 500 },
    );
  }
}
