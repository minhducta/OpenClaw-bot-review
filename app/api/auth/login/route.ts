import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "oc_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const { username, password } = body as { username?: string; password?: string };

  const expectedUsername = process.env.DASHBOARD_USERNAME || "admin";
  const expectedPassword = process.env.DASHBOARD_PASSWORD || "changeme";

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
  }

  if (username !== expectedUsername || password !== expectedPassword) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // Create a simple session token
  const sessionToken = Buffer.from(
    `${username}:${Date.now()}:${Math.random().toString(36).slice(2)}`
  ).toString("base64");

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });

  return response;
}
