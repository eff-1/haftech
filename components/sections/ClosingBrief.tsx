"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { WhatsAppIcon } from "@/components/ui/FloatingWhatsApp";

interface ClosingBriefProps {
  directEmail?: string;
  whatsappNumber?: string;
}

const PROJECT_TYPES = [
  "Web application",
  "Custom software",
  "Backend & API",
  "Automation / Architecture",
];

const TIMELINES = ["4–8 weeks", "2–3 months", "Flexible / Exploring"];

const SESSION_TYPES = [
  "15-min Discovery Call",
  "30-min Architecture Review",
  "45-min Product Scoping",
];

const TIME_WINDOWS = [
  "09:00 – 11:00 WAT (08:00 – 10:00 UTC)",
  "12:00 – 15:00 WAT (11:00 – 14:00 UTC)",
  "16:00 – 18:30 WAT (15:00 – 17:30 UTC)",
];

function getDefaultCallDate() {
  const d = new Date(Date.now() + 86400000);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  return d.toISOString().split("T")[0];
}

export function ClosingBrief({ directEmail, whatsappNumber }: ClosingBriefProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [docked, setDocked] = useState(
    () =>
      typeof document !== "undefined" &&
      !document.getElementById("wa-dock-target") &&
      !document.getElementById("closing-contact") &&
      !document.getElementById("founder-contact")
  );

  useEffect(() => {
    const updateDocked = () => {
      const vh = window.innerHeight || 800;
      const target =
        document.getElementById("wa-dock-target") ||
        document.getElementById("closing-contact") ||
        document.getElementById("founder-contact");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const startDist = vh + 360;
      const endDist = vh * 0.85;
      const raw = (startDist - rect.top) / Math.max(1, startDist - endDist);
      setDocked(raw >= 0.99);
    };

    updateDocked();
    window.addEventListener("scroll", updateDocked, { passive: true });
    window.addEventListener("resize", updateDocked, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateDocked);
      window.removeEventListener("resize", updateDocked);
    };
  }, []);
  const [mode, setMode] = useState<"brief" | "call">("brief");
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [sessionType, setSessionType] = useState(SESSION_TYPES[0]);
  const [callDate, setCallDate] = useState(getDefaultCallDate);
  const [callWindow, setCallWindow] = useState(TIME_WINDOWS[0]);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const buildBriefSummary = () =>
    mode === "call"
      ? `Session Booking: ${sessionType}\nDate: ${callDate}\nTime Window: ${callWindow}\nName: ${name || "Not provided"}\nTopic: ${message || "Project discovery"}`
      : `Project: ${projectType}\nTimeline: ${timeline}\nName: ${name || "Not provided"}\nDetails: ${message || "Let's discuss scope."}`;

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
        `Hi HafTech — ${buildBriefSummary()}`
      )}`
    : null;

  const mailtoHref = directEmail
    ? `mailto:${directEmail}?subject=${encodeURIComponent(
        mode === "call" ? `Book Call: ${sessionType} (${callDate})` : `Project Brief: ${projectType}`
      )}&body=${encodeURIComponent(buildBriefSummary())}`
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    const payloadProjectType = mode === "call" ? `Call Booking · ${sessionType}` : projectType;
    const payloadTimeline = mode === "call" ? `${callDate} (${callWindow})` : timeline;
    const rawMsg = message.trim();
    const payloadMessage =
      mode === "call"
        ? `Session booking request: ${sessionType} on ${callDate} during ${callWindow}. ${rawMsg || "Engineering discovery call."}`
        : rawMsg.length >= 10
        ? rawMsg
        : `${projectType} inquiry (${timeline}). ${rawMsg}`;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          projectType: payloadProjectType,
          timeline: payloadTimeline,
          message: payloadMessage,
          website_hp: websiteHp,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(json.error || "Please check your details and try again.");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please use the classic form or direct email.");
    }
  };

  return (
    <div className="relative z-10 mt-8">
      {!isOpen ? (
        <div id="wa-dock-target" className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Link
            href="/contact"
            className="btn inline-flex items-center justify-center px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider cursor-pointer shadow-xs hover:shadow-sm"
            style={{ minHeight: 38, textDecoration: "none" }}
          >
            Classic form →
          </Link>

          <button
            type="button"
            onClick={() => {
              setMode("call");
              setStatus("idle");
              setIsOpen(true);
            }}
            className="btn btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
            style={{ minHeight: 38 }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full bg-[var(--ht-blue)]"
              aria-hidden="true"
            />
            <span>Book a Call</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("brief");
              setStep(1);
              setStatus("idle");
              setIsOpen(true);
            }}
            className="inline-flex items-center justify-center px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider underline underline-offset-4 text-[var(--ht-blue)] hover:text-[var(--text)] cursor-pointer"
            style={{ minHeight: 38 }}
          >
            Guided brief
          </button>

          {whatsappHref && docked && (
            <div className="relative inline-flex items-center">
              <div
                className="bg-[var(--ht-blue)] hover:bg-[#25374d] transition-colors shadow-sm"
                style={{
                  clipPath: "polygon(0% 0%, 90% 0%, 100% 50%, 90% 100%, 0% 100%, 8% 50%)",
                }}
              >
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 pl-4 pr-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider no-underline"
                  style={{ minHeight: 38, color: "#f7f5f0" }}
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>Send a text</span>
                </a>
              </div>
            </div>
          )}

          {directEmail && !whatsappHref && (
            <a
              href={`mailto:${directEmail}`}
              className="inline-flex items-center justify-center px-2 py-3 font-mono text-xs underline underline-offset-4 text-[var(--ht-blue)] hover:text-[var(--text)]"
              style={{ minHeight: 48 }}
            >
              {directEmail}
            </a>
          )}
        </div>
      ) : (
        /* Light-Surface Guided Brief & Book-a-Call Interface */
        <div
          className="relative mt-6 max-w-2xl border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-5 sm:p-7 shadow-xs text-[var(--text)]"
          role="region"
          aria-label={mode === "call" ? "Book a discovery call" : "Guided project brief"}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("call");
                  setStatus("idle");
                }}
                className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-1.5 border transition-colors cursor-pointer"
                style={{
                  borderColor: mode === "call" ? "var(--ht-blue)" : "var(--line)",
                  backgroundColor: mode === "call" ? "var(--ht-blue)" : "transparent",
                  color: mode === "call" ? "var(--ht-ivory)" : "var(--text-2)",
                  fontWeight: 600,
                }}
              >
                Book a Call
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("brief");
                  setStatus("idle");
                }}
                className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-1.5 border transition-colors cursor-pointer"
                style={{
                  borderColor: mode === "brief" ? "var(--ht-blue)" : "var(--line)",
                  backgroundColor: mode === "brief" ? "var(--ht-blue)" : "transparent",
                  color: mode === "brief" ? "var(--ht-ivory)" : "var(--text-2)",
                  fontWeight: 600,
                }}
              >
                Guided Brief ({`0${step}/03`})
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)] px-2 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
              style={{ minHeight: 40 }}
              aria-label="Close panel"
            >
              Close ×
            </button>
          </div>

          {status === "success" ? (
            <div className="py-6" role="status" aria-live="polite">
              <p className="font-mono text-xs text-[var(--ht-blue)] uppercase tracking-wider font-semibold">
                {mode === "call" ? "Session Request Received" : "Brief Received"}
              </p>
              <h3
                className="mt-2 text-2xl text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)", fontWeight: 500 }}
              >
                Thank you, {name}.
              </h3>
              <p className="mt-2 text-sm text-[var(--text-2)] leading-relaxed">
                {mode === "call"
                  ? `We received your ${sessionType} request for ${callDate} (${callWindow}) and will confirm your calendar link shortly.`
                  : "We review technical specifications directly and reply within two business days."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setStep(1);
                    setMessage("");
                  }}
                  className="btn btn-secondary font-mono text-xs px-4 py-2.5 cursor-pointer"
                  style={{ minHeight: 44 }}
                >
                  {mode === "call" ? "Pick another slot" : "Start another brief"}
                </button>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn font-mono text-xs px-4 py-2.5 inline-flex items-center"
                    style={{ minHeight: 44, textDecoration: "none" }}
                  >
                    Confirm on WhatsApp ↗
                  </a>
                )}
              </div>
            </div>
          ) : mode === "call" ? (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div style={{ display: "none" }} aria-hidden="true">
                <label htmlFor="call_hp">Leave empty</label>
                <input
                  id="call_hp"
                  type="text"
                  value={websiteHp}
                  onChange={(e) => setWebsiteHp(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div>
                <p className="font-mono text-xs text-[var(--text-2)] uppercase tracking-wider font-semibold mb-2">
                  Session Format
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {SESSION_TYPES.map((s) => {
                    const active = sessionType === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSessionType(s)}
                        aria-pressed={active}
                        className="text-left font-mono text-[11px] px-3 py-2.5 border transition-colors cursor-pointer"
                        style={{
                          minHeight: 42,
                          borderColor: active ? "var(--ht-blue)" : "var(--line)",
                          backgroundColor: active ? "rgba(52, 76, 104, 0.09)" : "var(--bg)",
                          color: active ? "var(--ht-blue)" : "var(--text)",
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="call-date"
                    className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="call-date"
                    type="date"
                    required
                    min={getDefaultCallDate()}
                    value={callDate}
                    onChange={(e) => setCallDate(e.target.value)}
                    className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                    style={{ minHeight: 44 }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="call-window"
                    className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                  >
                    Time Window
                  </label>
                  <select
                    id="call-window"
                    value={callWindow}
                    onChange={(e) => setCallWindow(e.target.value)}
                    className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                    style={{ minHeight: 44 }}
                  >
                    {TIME_WINDOWS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="call-name"
                    className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="call-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                    style={{ minHeight: 44 }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="call-email"
                    className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                  >
                    Email for Calendar Invite
                  </label>
                  <input
                    id="call-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                    style={{ minHeight: 44 }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="call-topic"
                  className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                >
                  Discussion Topic (Optional)
                </label>
                <input
                  id="call-topic"
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="e.g. Custom MVP build, system rebuild, or automation scope"
                  className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                  style={{ minHeight: 44 }}
                />
              </div>

              {status === "error" && (
                <p className="font-mono text-xs text-[#9a3412]" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-[var(--ht-blue)] underline underline-offset-4"
                  >
                    Schedule via WhatsApp ↗
                  </a>
                ) : (
                  <span className="font-mono text-[11px] text-[var(--text-2)]">
                    Direct calendar confirmation
                  </span>
                )}
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="btn font-mono text-xs font-semibold px-5 py-2.5 cursor-pointer disabled:opacity-60"
                  style={{ minHeight: 44 }}
                >
                  {status === "loading" ? "Requesting..." : "Request Call Slot →"}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {/* Honeypot */}
              <div style={{ display: "none" }} aria-hidden="true">
                <label htmlFor="brief_hp">Leave empty</label>
                <input
                  id="brief_hp"
                  type="text"
                  value={websiteHp}
                  onChange={(e) => setWebsiteHp(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {step === 1 && (
                <div>
                  <p className="font-mono text-xs text-[var(--text-2)] uppercase tracking-wider font-semibold">
                    01 · What are we engineering?
                  </p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {PROJECT_TYPES.map((type) => {
                      const selected = projectType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          aria-pressed={selected}
                          className="text-left font-mono text-xs px-4 py-3 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
                          style={{
                            minHeight: 44,
                            borderColor: selected ? "var(--ht-blue)" : "var(--line)",
                            backgroundColor: selected ? "rgba(52, 76, 104, 0.08)" : "var(--bg)",
                            color: selected ? "var(--ht-blue)" : "var(--text)",
                            fontWeight: selected ? 600 : 400,
                          }}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <Link
                      href="/contact"
                      className="font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)] underline"
                    >
                      Use classic form instead →
                    </Link>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="btn font-mono text-xs font-semibold px-5 py-2.5 cursor-pointer"
                      style={{ minHeight: 44 }}
                    >
                      Next: Timeline →
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p className="font-mono text-xs text-[var(--text-2)] uppercase tracking-wider font-semibold">
                    02 · Target timeline & scope
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {TIMELINES.map((t) => {
                      const selected = timeline === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTimeline(t)}
                          aria-pressed={selected}
                          className="font-mono text-xs px-3.5 py-2.5 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
                          style={{
                            minHeight: 44,
                            borderColor: selected ? "var(--ht-blue)" : "var(--line)",
                            backgroundColor: selected ? "rgba(52, 76, 104, 0.08)" : "var(--bg)",
                            color: selected ? "var(--ht-blue)" : "var(--text)",
                            fontWeight: selected ? 600 : 400,
                          }}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="brief-message"
                      className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1.5"
                    >
                      Short summary (what should the system do?)
                    </label>
                    <textarea
                      id="brief-message"
                      rows={3}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. Multi-vendor platform with automated vendor payouts and inventory sync..."
                      className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm p-3 focus:border-[var(--ht-blue)] focus:outline-none"
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)] px-2 py-2 cursor-pointer"
                      style={{ minHeight: 44 }}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="btn font-mono text-xs font-semibold px-5 py-2.5 cursor-pointer"
                      style={{ minHeight: 44 }}
                    >
                      Next: Contact →
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <p className="font-mono text-xs text-[var(--text-2)] uppercase tracking-wider font-semibold">
                    03 · Where should we reply?
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="brief-name"
                        className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                      >
                        Your name
                      </label>
                      <input
                        id="brief-name"
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                        style={{ minHeight: 44 }}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="brief-email"
                        className="block font-mono text-xs text-[var(--text-2)] uppercase mb-1"
                      >
                        Email address
                      </label>
                      <input
                        id="brief-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full bg-[var(--bg)] border border-line text-[var(--text)] text-sm px-3 py-2.5 focus:border-[var(--ht-blue)] focus:outline-none"
                        style={{ minHeight: 44 }}
                      />
                    </div>
                  </div>

                  {status === "error" && (
                    <p className="mt-3 font-mono text-xs text-[#9a3412]" role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)] px-2 py-2 cursor-pointer"
                      style={{ minHeight: 44 }}
                    >
                      ← Back
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary font-mono text-xs px-4 py-2.5 inline-flex items-center"
                          style={{ minHeight: 44, textDecoration: "none" }}
                        >
                          Send via WhatsApp ↗
                        </a>
                      )}
                      {!whatsappHref && mailtoHref && (
                        <a
                          href={mailtoHref}
                          className="btn btn-secondary font-mono text-xs px-4 py-2.5 inline-flex items-center"
                          style={{ minHeight: 44, textDecoration: "none" }}
                        >
                          Open in Email ↗
                        </a>
                      )}
                      <button
                        type="submit"
                        disabled={status === "loading"}
                        className="btn font-mono text-xs font-semibold px-5 py-2.5 cursor-pointer disabled:opacity-60"
                        style={{ minHeight: 44 }}
                      >
                        {status === "loading" ? "Sending..." : "Submit brief →"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
