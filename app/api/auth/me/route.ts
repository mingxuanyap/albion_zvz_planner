import { NextRequest, NextResponse } from "next/server";
import {
  getSession,
  SESSION_COOKIE,
} from "../../../../lib/auth/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await getSession(token);

  if (!session) {
    return NextResponse.json(
      {
        status: false,
        message: "Unauthenticated",
      },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return NextResponse.json(
    {
      status: true,
      message: "Success",
      data: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
        mustChangePassword: session.user.mustChangePassword,
        permissions: session.user.permissions.map(
          (item) => item.permission
        ),
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}