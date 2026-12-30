import { NextRequest, NextResponse } from "next/server";
import {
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
      { status: 403 }
    );
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    await deleteSession(token);
  }

  const response = NextResponse.json({
    status: true,
    message: "Logout successful",
  });

  response.cookies.set(SESSION_COOKIE, "", {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });

  return response;
}