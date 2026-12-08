"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export function StudioLoginGate() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [companyFax, setCompanyFax] = useState("");
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/studio/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          totpCode: totpCode.trim() || undefined,
          company_fax: companyFax,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        requiresTotp?: boolean;
      };
      if (!res.ok) {
        if (json.requiresTotp) setRequiresTotp(true);
        setError(json.error || "Authentication rejected.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while verifying session.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-7 sm:p-9 shadow-sm">
        <div className="flex items-center gap-3 pb-5 border-b border-line">
          <Image
            src="/brand/ht-symbol.png"
            alt="HafTech"
            width={34}
            height={34}
            className="rounded-sm"
          />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ht-blue)]">
              HafTech Control
            </p>
            <p className="text-xs text-[var(--text-2)]">Private Studio Console</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Honeypot against automated credential scanners */}
          <div style={{ display: "none" }} aria-hidden="true">
            <label htmlFor="company_fax">Company Fax</label>
            <input
              id="company_fax"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={companyFax}
              onChange={(e) => setCompanyFax(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="studio-pass"
              className="block font-mono text-xs uppercase tracking-wider text-[var(--text-2)] mb-1.5"
            >
              Administrator Password
            </label>
            <input
              id="studio-pass"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter studio passphrase"
              className="w-full bg-[var(--bg)] border border-line px-3.5 py-2.5 text-sm text-[var(--text)] focus:border-[var(--ht-blue)] focus:outline-none"
              style={{ minHeight: 44 }}
            />
          </div>

          {requiresTotp && (
            <div>
              <label
                htmlFor="studio-totp"
                className="block font-mono text-xs uppercase tracking-wider text-[var(--ht-blue)] mb-1.5"
              >
                Two-Factor Authenticator Code (6 digits)
              </label>
              <input
                id="studio-totp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="000000"
                className="w-full bg-[var(--bg)] border border-[var(--ht-blue)] px-3.5 py-2.5 font-mono text-sm tracking-widest text-[var(--text)] focus:outline-none"
                style={{ minHeight: 44 }}
              />
            </div>
          )}

          {error && (
            <p className="font-mono text-xs text-[#9a3412] bg-[#fef2f2] border border-[#fecaca] px-3 py-2" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn w-full justify-center font-mono text-xs uppercase tracking-wider cursor-pointer disabled:opacity-60"
            style={{ minHeight: 46 }}
          >
            {loading ? "Verifying..." : "Authenticate Session →"}
          </button>

          <p className="text-[11px] font-mono text-[var(--text-2)] text-center">
            Protected by scrypt hashing, session rotation, and rate limiting.
          </p>
        </form>
      </div>
    </div>
  );
}
