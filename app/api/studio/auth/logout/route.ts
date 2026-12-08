import { NextResponse } from "next/server";
import {
  appendAuditLog,
  invalidateSession,
  isValidOrigin,
  SESSION_COOKIE_NAME,
  verifyCurrentSession,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const session = await verifyCurrentSession();
  if (session.sessionId) {
    await invalidateSession(session.sessionId);
    await appendAuditLog("LOGOUT", "Admin session terminated");
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
