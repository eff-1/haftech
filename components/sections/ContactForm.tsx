"use client";
import React, { useState } from "react";
import { ThemedDatePicker, ThemedSelect } from "@/components/ui/ThemedInputs";

const SESSION_FORMATS = [
  "15-min Discovery Call",
  "30-min Architecture Review",
  "45-min Product Scoping",
];

const SESSION_SLOTS = [
  "09:00 – 11:00 WAT (08:00 – 10:00 UTC)",
  "12:00 – 15:00 WAT (11:00 – 14:00 UTC)",
  "16:00 – 18:30 WAT (15:00 – 17:30 UTC)",
];

function getNextWeekdayDate() {
  const d = new Date(Date.now() + 86400000);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  return d.toISOString().split("T")[0];
}

export function ContactForm() {
  const [mode, setMode] = useState<"enquiry" | "call">("enquiry");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: "Custom software / Web application",
    message: "",
    budget: "",
    timeline: "",
    website_hp: "", // Honeypot field
  });
  const [callData, setCallData] = useState({
    sessionFormat: SESSION_FORMATS[0],
    date: getNextWeekdayDate(),
    slot: SESSION_SLOTS[0],
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "name" || name === "email" || name === "message") {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (formData.name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address (e.g. name@company.com).";
    }
    if (mode === "enquiry" && formData.message.trim().length < 10) {
      nextErrors.message = "Please describe your project (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setStatus("error");
      setErrorMessage("Please fix the highlighted fields below.");
      return;
    }

    setFieldErrors({});
    setStatus("loading");

    const payload =
      mode === "call"
        ? {
            ...formData,
            projectType: `Call Booking · ${callData.sessionFormat}`,
            timeline: `${callData.date} (${callData.slot})`,
            message:
              formData.message.trim().length >= 10
                ? `Session request (${callData.sessionFormat} on ${callData.date}, ${callData.slot}): ${formData.message.trim()}`
                : `Session booking request: ${callData.sessionFormat} on ${callData.date} (${callData.slot}). ${formData.message.trim()}`,
          }
        : formData;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(json.error || "Unable to send your enquiry. Please try again.");
        return;
      }

      setStatus("success");
      setFormData({
        name: "",
        email: "",
        projectType: "Custom software / Web application",
        message: "",
        budget: "",
        timeline: "",
        website_hp: "",
      });
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please try sending directly via email.");
    }
  };

  return (
    <div className="border border-line bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4 mb-6" role="tablist" aria-label="Contact mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "enquiry"}
          onClick={() => {
            setMode("enquiry");
            setStatus("idle");
          }}
          className="font-mono text-xs uppercase tracking-wider px-4 py-2 border transition-colors cursor-pointer"
          style={{
            borderColor: mode === "enquiry" ? "var(--ht-blue)" : "var(--line)",
            backgroundColor: mode === "enquiry" ? "var(--ht-blue)" : "transparent",
            color: mode === "enquiry" ? "var(--ht-ivory)" : "var(--text-2)",
            fontWeight: 600,
          }}
        >
          Project Enquiry
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "call"}
          onClick={() => {
            setMode("call");
            setStatus("idle");
          }}
          className="font-mono text-xs uppercase tracking-wider px-4 py-2 border transition-colors cursor-pointer"
          style={{
            borderColor: mode === "call" ? "var(--ht-blue)" : "var(--line)",
            backgroundColor: mode === "call" ? "var(--ht-blue)" : "transparent",
            color: mode === "call" ? "var(--ht-ivory)" : "var(--text-2)",
            fontWeight: 600,
          }}
        >
          Book a Call / Session
        </button>
      </div>

      {status === "success" ? (
        <div className="p-6 bg-[var(--bg)] border border-line" role="alert">
          <p className="label text-xs text-[var(--accent)]">
            {mode === "call" ? "Session Request Received" : "Enquiry Received"}
          </p>
          <h2 className="mt-2 text-xl font-medium" style={{ fontFamily: "var(--font-display)" }}>
            Thank you for reaching out.
          </h2>
          <p className="mt-2 text-sm text-[var(--text-2)] leading-relaxed">
            {mode === "call"
              ? `We received your ${callData.sessionFormat} request for ${callData.date} (${callData.slot}) and will confirm your invite link shortly.`
              : "Your message has been delivered to the studio inbox. We review technical specifications and respond with initial scoping feedback within two business days."}
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="mt-6 btn text-xs"
            style={{ minHeight: 40 }}
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Honeypot field: hidden visually and from screen readers */}
          <div style={{ display: "none" }} aria-hidden="true">
            <label htmlFor="website_hp">Website URL (leave empty)</label>
            <input
              type="text"
              id="website_hp"
              name="website_hp"
              value={formData.website_hp}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="label text-xs block mb-1"
                style={{ color: "var(--text)" }}
              >
                Your Name <span className="text-[var(--accent)]">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Alex Morgan"
                className={`w-full bg-[var(--bg)] border px-3 py-2.5 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)] ${
                  fieldErrors.name ? "border-red-500" : "border-[var(--ht-border-strong)]"
                }`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="label text-xs block mb-1"
                style={{ color: "var(--text)" }}
              >
                Email Address <span className="text-[var(--accent)]">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="alex@company.com"
                className={`w-full bg-[var(--bg)] border px-3 py-2.5 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)] ${
                  fieldErrors.email ? "border-red-500" : "border-[var(--ht-border-strong)]"
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>
          </div>

          {mode === "call" ? (
            <div className="grid gap-6 sm:grid-cols-3 border border-line bg-[var(--bg)] p-4">
              <div>
                <label
                  htmlFor="sessionFormat"
                  className="label text-xs block mb-1"
                  style={{ color: "var(--text)" }}
                >
                  Session Format
                </label>
                <ThemedSelect
                  id="sessionFormat"
                  value={callData.sessionFormat}
                  options={SESSION_FORMATS}
                  onChange={(val) => setCallData((prev) => ({ ...prev, sessionFormat: val }))}
                />
              </div>
              <div>
                <label
                  htmlFor="sessionDate"
                  className="label text-xs block mb-1"
                  style={{ color: "var(--text)" }}
                >
                  Preferred Date
                </label>
                <ThemedDatePicker
                  id="sessionDate"
                  min={getNextWeekdayDate()}
                  value={callData.date}
                  onChange={(val) => setCallData((prev) => ({ ...prev, date: val }))}
                />
              </div>
              <div>
                <label
                  htmlFor="sessionSlot"
                  className="label text-xs block mb-1"
                  style={{ color: "var(--text)" }}
                >
                  Time Window
                </label>
                <ThemedSelect
                  id="sessionSlot"
                  value={callData.slot}
                  options={SESSION_SLOTS}
                  onChange={(val) => setCallData((prev) => ({ ...prev, slot: val }))}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="projectType"
                  className="label text-xs block mb-1.5"
                  style={{ color: "var(--text)" }}
                >
                  Project Focus
                </label>
                <ThemedSelect
                  id="projectType"
                  value={formData.projectType}
                  options={[
                    "Custom software / Web application",
                    "Backend & API engineering",
                    "Business workflow automation",
                    "System architecture review",
                    "Other engagement",
                  ]}
                  onChange={(val) => setFormData((prev) => ({ ...prev, projectType: val }))}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2 items-end">
                <div>
                  <label
                    htmlFor="budget"
                    className="label text-xs block mb-1.5 whitespace-nowrap"
                    style={{ color: "var(--text)" }}
                  >
                    Budget <span className="text-[var(--text-2)] font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    id="budget"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    placeholder="e.g. $5k - $15k"
                    className="w-full h-11 bg-[var(--bg)] border border-[var(--ht-border-strong)] px-3 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="timeline"
                    className="label text-xs block mb-1.5 whitespace-nowrap"
                    style={{ color: "var(--text)" }}
                  >
                    Timeline <span className="text-[var(--text-2)] font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    id="timeline"
                    name="timeline"
                    value={formData.timeline}
                    onChange={handleChange}
                    placeholder="e.g. Q1 launch / 6 weeks"
                    className="w-full h-11 bg-[var(--bg)] border border-[var(--ht-border-strong)] px-3 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="message"
              className="label text-xs block mb-1"
              style={{ color: "var(--text)" }}
            >
              {mode === "call"
                ? "Call Agenda / Project Notes"
                : "Project Specifications & Context"}{" "}
              {mode === "enquiry" && <span className="text-[var(--accent)]">*</span>}
            </label>
            <textarea
              id="message"
              name="message"
              required={mode === "enquiry"}
              rows={mode === "call" ? 4 : 5}
              value={formData.message}
              onChange={handleChange}
              placeholder={
                mode === "call"
                  ? "What would you like to cover on the call? Outline goals, stack, or questions."
                  : "What are you building? Outline your current constraints, existing stack, and primary objectives."
              }
              className={`w-full bg-[var(--bg)] border p-3 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)] leading-relaxed ${
                fieldErrors.message ? "border-red-500" : "border-[var(--ht-border-strong)]"
              }`}
            />
            {fieldErrors.message && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.message}</p>
            )}
          </div>

          {status === "error" && (
            <div className="p-3 border border-red-300 bg-red-50 text-red-800 text-xs" role="alert">
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={status === "loading"}
              className="btn justify-center"
              style={{ minHeight: 48 }}
            >
              {status === "loading"
                ? "Submitting..."
                : mode === "call"
                ? "Request session slot"
                : "Send project enquiry"}
            </button>

            <span className="label text-[11px] text-[var(--text-2)]">
              No spam. Direct reply from engineering.
            </span>
          </div>
        </form>
      )}
    </div>
  );
}

