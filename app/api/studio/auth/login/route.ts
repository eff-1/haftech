import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendAuditLog,
  checkLoginRateLimit,
  getActiveTotpSecret,
  hashClientKey,
  issueRotatedSession,
  isValidOrigin,
  recordLoginAttempt,
  SESSION_COOKIE_NAME,
  verifyAdminCredentials,
  verifyCurrentSession,
  verifyTotpToken,
} from "@/lib/auth";

const LoginSchema = z.object({
  password: z.string().min(1).max(200),
  totpCode: z.string().max(12).optional(),
  company_fax: z.string().optional(), // Honeypot trap against automated scanners
});

export async function POST(request: Request) {
  try {
    if (!isValidOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";
    const clientKey = hashClientKey(ip);

    const limit = await checkLoginRateLimit(clientKey);
    if (limit.blocked) {
      await appendAuditLog("LOGIN_BLOCKED", `Rate limit triggered (cooldown ${limit.retryAfterSeconds}s)`);
      return NextResponse.json(
        { error: `Too many failed attempts. Retry in ${limit.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const raw = await request.json();
    const parsed = LoginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Password is required." }, { status: 400 });
    }

    const { password, totpCode, company_fax } = parsed.data;

    // Honeypot triggered — log & reject safely without revealing trap
    if (company_fax && company_fax.trim().length > 0) {
      await recordLoginAttempt(clientKey, false);
      await appendAuditLog("LOGIN_HONEYPOT", "Automated bot honeypot field filled");
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
      return NextResponse.json(
        { error: "Admin password not configured on server (ADMIN_PASSWORD_HASH or ADMIN_PASSWORD)." },
        { status: 503 }
      );
    }

    const validPassword = await verifyAdminCredentials(password);
    if (!validPassword) {
      await recordLoginAttempt(clientKey, false);
      await appendAuditLog("LOGIN_FAILED", "Invalid password attempt");
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const totpSecret = await getActiveTotpSecret();
    if (totpSecret) {
      if (!totpCode) {
        return NextResponse.json(
          { error: "Two-factor authenticator code is required.", requiresTotp: true },
          { status: 401 }
        );
      }
      if (!verifyTotpToken(totpSecret, totpCode)) {
        await recordLoginAttempt(clientKey, false);
        await appendAuditLog("LOGIN_2FA_FAILED", "Invalid TOTP 2FA verification code");
        return NextResponse.json(
          { error: "Invalid two-factor verification code.", requiresTotp: true },
          { status: 401 }
        );
      }
    }

    const existing = await verifyCurrentSession();
    const { cookieValue, expiresAt } = await issueRotatedSession(existing.sessionId);
    await recordLoginAttempt(clientKey, true);
    await appendAuditLog("LOGIN_SUCCESS", "Authenticated studio session issued cleanly");

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Authentication service error" }, { status: 500 });
  }
}
