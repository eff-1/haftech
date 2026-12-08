"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CONSENT_KEY = "haftech_analytics_consent";
const SESSION_KEY = "haftech_session_id";
const VISITED_KEY = "haftech_seen_flag";

function subscribeConsent(cb: () => void) {
  window.addEventListener("haftech-consent-change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("haftech-consent-change", cb);
    window.removeEventListener("storage", cb);
  };
}

function getConsentSnapshot(): string {
  try {
    return localStorage.getItem(CONSENT_KEY) || "unset";
  } catch {
    return "unset";
  }
}

const emptySub = () => () => {};

export function SiteTelemetry({ gaMeasurementId }: { gaMeasurementId?: string }) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySub,
    () => true,
    () => false
  );

  const consentState = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    () => "settled"
  );

  // Privacy-conscious first-party pageview telemetry (no raw IP storage)
  useEffect(() => {
    if (!pathname) return;
    if (navigator.doNotTrack === "1") return;

    try {
      let sid = sessionStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(SESSION_KEY, sid);
      }
      const hasVisited = localStorage.getItem(VISITED_KEY) === "1";
      if (!hasVisited) localStorage.setItem(VISITED_KEY, "1");

      const payload = JSON.stringify({
        path: pathname,
        sessionId: sid,
        referrer: document.referrer || "",
        isNewVisitor: !hasVisited,
        viewportWidth: window.innerWidth,
      });

      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/analytics/collect",
          new Blob([payload], { type: "application/json" })
        );
      } else {
        fetch("/api/analytics/collect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Ignore storage restricted frames
    }
  }, [pathname]);

  // Optional GA4 loader (only activates after visitor grants analytics consent)
  useEffect(() => {
    if (!gaMeasurementId || consentState !== "accepted") return;
    const existing = document.getElementById("haftech-ga4-src");
    if (!existing) {
      const s = document.createElement("script");
      s.id = "haftech-ga4-src";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
      document.head.appendChild(s);

      const inline = document.createElement("script");
      inline.id = "haftech-ga4-init";
      inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}', { anonymize_ip: true });`;
      document.head.appendChild(inline);
    }
  }, [gaMeasurementId, consentState]);

  const setConsent = (val: "accepted" | "declined") => {
    try {
      localStorage.setItem(CONSENT_KEY, val);
      window.dispatchEvent(new Event("haftech-consent-change"));
    } catch {
      // ignore
    }
  };

  if (!mounted || !gaMeasurementId || consentState !== "unset") {
    return null;
  }

  return (
    <aside
      aria-label="Analytics consent"
      className="fixed bottom-4 right-4 z-50 max-w-sm border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-4 shadow-lg text-xs"
    >
      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ht-blue)]">
        Analytics Preference
      </p>
      <p className="mt-1.5 text-[var(--text-2)] leading-relaxed">
        We run anonymized first-party traffic counts. Allow optional Google Analytics 4 cookies to help measure search performance?{" "}
        <Link href="/privacy" className="underline text-[var(--text)]">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setConsent("accepted")}
          className="btn text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 cursor-pointer"
        >
          Allow GA4
        </button>
        <button
          type="button"
          onClick={() => setConsent("declined")}
          className="btn btn-secondary text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 cursor-pointer"
        >
          Essential only
        </button>
      </div>
    </aside>
  );
}
