import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  appendAuditLog,
  generateTotpSecret,
  getTotpOtpAuthUri,
  hashPasswordScrypt,
  isValidOrigin,
  verifyCurrentSession,
  verifyTotpToken,
} from "@/lib/auth";
import { CmsSettings } from "@/lib/schema";
import { readStudioStore, writeStudioStore } from "@/lib/studio-store";

export async function POST(request: Request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const session = await verifyCurrentSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: "save-settings" | "rotate-password" | "init-totp" | "confirm-totp" | "disable-totp";
      settings?: unknown;
      newPassword?: string;
      totpSecret?: string;
      totpCode?: string;
    };

    const store = await readStudioStore();

    if (body.action === "rotate-password") {
      if (!body.newPassword || body.newPassword.length < 10) {
        return NextResponse.json(
          { error: "New password must be at least 10 characters." },
          { status: 400 }
        );
      }
      store.settings.passwordHash = hashPasswordScrypt(body.newPassword);
      const wr = await writeStudioStore(store);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });
      await appendAuditLog("SECURITY_PASSWORD_ROTATED", "Admin password rotated with scrypt hash");
      return NextResponse.json({ ok: true });
    }

    if (body.action === "init-totp") {
      const secret = generateTotpSecret();
      const otpAuthUri = getTotpOtpAuthUri(secret);
      return NextResponse.json({ ok: true, secret, otpAuthUri });
    }

    if (body.action === "confirm-totp") {
      if (!body.totpSecret || !body.totpCode || !verifyTotpToken(body.totpSecret, body.totpCode)) {
        return NextResponse.json({ error: "Invalid verification code for TOTP setup." }, { status: 400 });
      }
      store.settings.totpSecret = body.totpSecret;
      store.settings.totpEnabled = true;
      const wr = await writeStudioStore(store);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });
      await appendAuditLog("SECURITY_2FA_ENABLED", "TOTP 2FA verified and enabled");
      return NextResponse.json({ ok: true, totpEnabled: true });
    }

    if (body.action === "disable-totp") {
      store.settings.totpEnabled = false;
      store.settings.totpSecret = undefined;
      const wr = await writeStudioStore(store);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });
      await appendAuditLog("SECURITY_2FA_DISABLED", "TOTP 2FA disabled by studio admin");
      return NextResponse.json({ ok: true, totpEnabled: false });
    }

    // Default: save general site settings cleanly (preserving existing secrets)
    const parsed = CmsSettings.safeParse({
      ...(body.settings as Record<string, unknown>),
      passwordHash: store.settings.passwordHash,
      totpSecret: store.settings.totpSecret,
      totpEnabled: store.settings.totpEnabled,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings fields" }, { status: 400 });
    }

    store.settings = parsed.data;
    const wr = await writeStudioStore(store);
    if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });

    await appendAuditLog("SETTINGS_UPDATED", "Updated brand, contact channels, and social links");
    revalidatePath("/");
    revalidatePath("/founder");
    revalidatePath("/contact");

    return NextResponse.json({
      ok: true,
      settings: {
        ...store.settings,
        passwordHash: undefined,
        totpSecret: undefined,
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed saving settings" }, { status: 500 });
  }
}
