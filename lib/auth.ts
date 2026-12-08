import crypto from "node:crypto";
import { cookies } from "next/headers";
import { readStudioStore, writeStudioStore } from "@/lib/studio-store";

export const SESSION_COOKIE_NAME = "ht_studio_sid";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MAX_LOGIN_FAILURES = 5;
const LOCKOUT_MS = 1000 * 60 * 15; // 15 minutes

/**
 * Private non-`/admin` studio path configured via env.
 * Never exposed in public nav, sitemap, or robots.txt.
 */
export function getDashboardPathSlug(): string {
  const configured = (process.env.ADMIN_DASHBOARD_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  if (configured && configured.toLowerCase() !== "admin" && /^[a-z0-9-]+$/i.test(configured)) {
    return configured;
  }
  return "studio-ops-7x9m";
}

export function isDashboardConfigured(): boolean {
  return Boolean(process.env.ADMIN_DASHBOARD_PATH && (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD));
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD_HASH ||
    process.env.ADMIN_PASSWORD ||
    "haftech-local-ephemeral-session-key-change-in-production"
  );
}

/**
 * scrypt password hashing: format `scrypt$<saltHex>$<hashHex>`
 */
export function hashPasswordScrypt(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordScrypt(plain: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(plain, salt, 64, { N: 16384, r: 8, p: 1 });
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export async function verifyAdminCredentials(plainPassword: string): Promise<boolean> {
  const store = await readStudioStore();
  // 1. Check CMS-updated password hash first
  if (store.settings.passwordHash) {
    return verifyPasswordScrypt(plainPassword, store.settings.passwordHash);
  }
  // 2. Check hashed env password
  if (process.env.ADMIN_PASSWORD_HASH) {
    return verifyPasswordScrypt(plainPassword, process.env.ADMIN_PASSWORD_HASH);
  }
  // 3. Fallback timing-safe compare on env plain password (development / initial setup)
  if (process.env.ADMIN_PASSWORD) {
    const a = crypto.createHash("sha256").update(plainPassword).digest();
    const b = crypto.createHash("sha256").update(process.env.ADMIN_PASSWORD).digest();
    return crypto.timingSafeEqual(a, b);
  }
  return false;
}

// ---------- Built-in RFC 6238 TOTP Two-Factor Authentication ----------
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32ToBuffer(b32: string): Buffer {
  const clean = b32.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(length = 20): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += BASE32_ALPHABET[bytes[i] % 32];
  }
  return out;
}

export function getTotpOtpAuthUri(secret: string, label = "Faruq@HafTech"): string {
  return `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}&issuer=HafTech&digits=6&period=30`;
}

export function verifyTotpToken(secret: string, code: string): boolean {
  const cleanCode = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleanCode)) return false;
  const key = base32ToBuffer(secret);
  const nowStep = Math.floor(Date.now() / 1000 / 30);

  for (const offset of [-1, 0, 1]) {
    const step = nowStep + offset;
    const msg = Buffer.alloc(8);
    msg.writeBigUInt64BE(BigInt(step), 0);
    const hmac = crypto.createHmac("sha1", key).update(msg).digest();
    const pos = hmac[hmac.length - 1] & 0x0f;
    const binary =
      ((hmac[pos] & 0x7f) << 24) |
      ((hmac[pos + 1] & 0xff) << 16) |
      ((hmac[pos + 2] & 0xff) << 8) |
      (hmac[pos + 3] & 0xff);
    const otp = String(binary % 1000000).padStart(6, "0");
    if (crypto.timingSafeEqual(Buffer.from(otp), Buffer.from(cleanCode))) {
      return true;
    }
  }
  return false;
}

export async function getActiveTotpSecret(): Promise<string | null> {
  const store = await readStudioStore();
  if (store.settings.totpEnabled && store.settings.totpSecret) {
    return store.settings.totpSecret;
  }
  if (process.env.ADMIN_TOTP_SECRET) {
    return process.env.ADMIN_TOTP_SECRET.trim();
  }
  return null;
}

// ---------- Signed Cookies & Persistent Session Rotation ----------
function signSessionId(sessionId: string, expiresAt: number): string {
  const payload = `${sessionId}.${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifySignedToken(token: string): { sessionId: string; expiresAt: number } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [sessionId, expStr, sig] = parts;
  const expiresAt = Number(expStr);
  if (!sessionId || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${sessionId}.${expStr}`)
    .digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return { sessionId, expiresAt };
}

export async function issueRotatedSession(previousSessionId?: string): Promise<{
  cookieValue: string;
  expiresAt: Date;
}> {
  const store = await readStudioStore();
  const sessionId = crypto.randomBytes(24).toString("hex");
  const expiresMs = Date.now() + SESSION_TTL_MS;
  const expiresAt = new Date(expiresMs);
  const nowIso = new Date().toISOString();

  // Prune expired & rotated previous session cleanly
  store.sessions = store.sessions
    .filter((s) => Date.parse(s.expiresAt) > Date.now() && s.sessionId !== previousSessionId)
    .slice(0, 20);

  store.sessions.push({
    sessionId,
    createdAt: nowIso,
    expiresAt: expiresAt.toISOString(),
    rotatedFrom: previousSessionId,
  });

  await writeStudioStore(store);
  return {
    cookieValue: signSessionId(sessionId, expiresMs),
    expiresAt,
  };
}

export async function verifyCurrentSession(): Promise<{ authenticated: boolean; sessionId?: string }> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return { authenticated: false };

  const parsed = verifySignedToken(raw);
  if (!parsed) return { authenticated: false };

  const store = await readStudioStore();
  // Verify server-side session record if store supports sessions
  if (store.sessions.length > 0) {
    const found = store.sessions.find(
      (s) => s.sessionId === parsed.sessionId && Date.parse(s.expiresAt) > Date.now()
    );
    if (!found) return { authenticated: false };
  }
  return { authenticated: true, sessionId: parsed.sessionId };
}

export async function invalidateSession(sessionId?: string): Promise<void> {
  if (!sessionId) return;
  const store = await readStudioStore();
  store.sessions = store.sessions.filter((s) => s.sessionId !== sessionId);
  await writeStudioStore(store);
}

// ---------- Rate Limit, Brute Force Lockout & Audit Logs ----------
export function hashClientKey(ip: string): string {
  return crypto.createHash("sha256").update(`rl:${ip}`).digest("hex").slice(0, 16);
}

export async function checkLoginRateLimit(clientKey: string): Promise<{
  blocked: boolean;
  retryAfterSeconds?: number;
}> {
  const store = await readStudioStore();
  const rec = store.rateLimits[clientKey];
  if (!rec?.lockedUntil) return { blocked: false };
  const remaining = Date.parse(rec.lockedUntil) - Date.now();
  if (remaining > 0) {
    return { blocked: true, retryAfterSeconds: Math.ceil(remaining / 1000) };
  }
  return { blocked: false };
}

export async function recordLoginAttempt(clientKey: string, success: boolean): Promise<void> {
  const store = await readStudioStore();
  const nowIso = new Date().toISOString();
  if (success) {
    delete store.rateLimits[clientKey];
  } else {
    const prev = store.rateLimits[clientKey]?.failures || 0;
    const failures = prev + 1;
    store.rateLimits[clientKey] = {
      failures,
      lockedUntil:
        failures >= MAX_LOGIN_FAILURES ? new Date(Date.now() + LOCKOUT_MS).toISOString() : undefined,
      updatedAt: nowIso,
    };
  }
  await writeStudioStore(store);
}

export async function appendAuditLog(action: string, details: string, actor = "studio-admin"): Promise<void> {
  const store = await readStudioStore();
  store.auditLogs = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      action,
      actor,
      details,
      createdAt: new Date().toISOString(),
    },
    ...store.auditLogs,
  ].slice(0, 200);
  await writeStudioStore(store);
}

export function isValidOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true; // Same-origin non-browser or server calls
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
