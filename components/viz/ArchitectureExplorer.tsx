"use client";

import React, { useState, useEffect } from "react";
import { layersCaption } from "@/content/copy";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

export interface LayerDetail {
  id: string;
  num: string;
  name: string;
  role: string;
  guarantee: string;
  responsibilities: string[];
  technologies: string[];
  failureModes: string;
}

export const ARCHITECTURE_LAYERS: LayerDetail[] = [
  {
    id: "ui",
    num: "01",
    name: "User Interface",
    role: "Presentation & Client State",
    guarantee: "Sub-100ms optimistic updates & zero layout shifts.",
    responsibilities: [
      "Semantic HTML & accessible ARIA patterns (WCAG 2.2 AA)",
      "Client state management and optimistic UI mutations",
      "Responsive, device-agnostic layouts with hardware transforms",
    ],
    technologies: ["React / Next.js", "TypeScript", "Tailwind CSS", "WAI-ARIA"],
    failureModes: "Hydration mismatches, dropped input states, uncaught boundary exceptions.",
  },
  {
    id: "edge",
    num: "02",
    name: "CDN / Edge",
    role: "Global Anycast & Static Delivery",
    guarantee: "Global sub-40ms TTFB for cached assets & edge routing.",
    responsibilities: [
      "Geographic routing to nearest Point of Presence (PoP)",
      "Automatic TLS 1.3 termination and HTTP/3 multiplexing",
      "Edge cache invalidation and immutable asset versioning",
    ],
    technologies: ["Vercel Edge Network", "Cloudflare Anycast", "Edge Workers"],
    failureModes: "Edge cache stampedes, TLS renegotiation drops, stale route caches.",
  },
  {
    id: "gateway",
    num: "03",
    name: "Routing & Gateway",
    role: "Reverse Proxy & Rate Defense",
    guarantee: "Per-tenant rate limiting and zero unprotected routes.",
    responsibilities: [
      "Route dispatch, payload compression, and CORS policy enforcement",
      "Token-bucket rate limiting against DDoS and automated credential stuffing",
      "Standardized JSON error contract formatting and health probes",
    ],
    technologies: ["Next.js Middleware", "Zod Schema Parser", "Upstash Redis"],
    failureModes: "Traffic spikes saturating gateway memory, misconfigured CORS headers.",
  },
  {
    id: "auth",
    num: "04",
    name: "Identity & RBAC",
    role: "Session Lifecycle & Access Control",
    guarantee: "Cryptographically signed sessions with instant revocation.",
    responsibilities: [
      "Argon2id password hashing and MFA challenge verification",
      "Role-based access control (RBAC) and tenant privilege enforcement",
      "Encrypted, HttpOnly, SameSite session cookie lifecycle",
    ],
    technologies: ["JWT / Secure Cookies", "OAuth2 / OIDC", "Argon2id", "Jose"],
    failureModes: "Token expiration in-flight, replay vulnerabilities, privilege escalation.",
  },
  {
    id: "logic",
    num: "05",
    name: "Domain Logic",
    role: "Business Rules & Workflows",
    guarantee: "Deterministic state transitions and strict idempotency keys.",
    responsibilities: [
      "Pure domain calculations, invoice generation, and discount pricing",
      "Explicit transaction boundaries with optimistic locking guards",
      "Domain event dispatching for downstream automated workflows",
    ],
    technologies: ["TypeScript Domain Services", "State Machines", "Zod Validation"],
    failureModes: "Race conditions during simultaneous checkout, non-idempotent duplicate calls.",
  },
  {
    id: "workers",
    num: "06",
    name: "Asynchronous Workers",
    role: "Background Processing & Retries",
    guarantee: "At-least-once job delivery with exponential backoff & dead-letter isolation.",
    responsibilities: [
      "Heavy asynchronous jobs (PDF generation, media encoding, bulk email)",
      "Scheduled cron automations and ledger reconciliation pipelines",
      "Dead-letter queue isolation for permanently failing tasks",
    ],
    technologies: ["Redis Queues (BullMQ)", "Inngest", "Cron Triggers", "Worker Pools"],
    failureModes: "Worker queue exhaustion, memory spikes during PDF rendering, poison-pill jobs.",
  },
  {
    id: "db",
    num: "07",
    name: "Database & Cache",
    role: "ACID Persistence & Integrity",
    guarantee: "Serializable transactions and foreign-key referential integrity.",
    responsibilities: [
      "Strict relational schema constraints, indexes, and automated migrations",
      "Connection pooling and automated read-replica routing",
      "In-memory Redis cache with sub-2ms read latencies",
    ],
    technologies: ["PostgreSQL", "Supabase / Neon", "Prisma / Drizzle", "Redis"],
    failureModes: "Connection pool exhaustion, long-running unindexed table locks, connection timeouts.",
  },
  {
    id: "ext",
    num: "08",
    name: "External Integrations",
    role: "Third-Party APIs & Webhooks",
    guarantee: "Circuit-breaker protection isolating external service outages.",
    responsibilities: [
      "Payment tokenization via Paystack, Stripe, and Flutterwave",
      "Transactional email dispatch via Resend and Postmark with DKIM/SPF verification",
      "HMAC cryptographic webhook signature verification",
    ],
    technologies: ["Paystack / Stripe SDK", "Resend API", "Crypto HMAC", "Circuit Breakers"],
    failureModes: "Third-party gateway 504 timeouts, dropped webhook notifications.",
  },
];

export interface TraceStep {
  layerIndex: number;
  stepTitle: string;
  action: string;
  businessImpact: string;
  annotation: string;
}

export interface Scenario {
  id: string;
  name: string;
  summary: string;
  steps: TraceStep[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "signin",
    name: "Sign In",
    summary: "Authentication and session token lifecycle.",
    steps: [
      {
        layerIndex: 0, // UI
        stepTitle: "Client Submits Encrypted Credentials",
        action: "Client encrypts email and password payload, validates form structure, and dispatches POST /api/auth/login.",
        businessImpact: "Zero clear-text exposure; client-side validation prevents unnecessary server roundtrips.",
        annotation: "PAYLOAD: { email, password } · HTTPS/TLS",
      },
      {
        layerIndex: 1, // Edge
        stepTitle: "Edge TLS Handshake & Geo-Route",
        action: "CDN terminates TLS 1.3 handshake at the nearest regional PoP within ~25ms and routes to origin.",
        businessImpact: "Minimizes connection latency across global mobile networks.",
        annotation: "EDGE POP: LHR1 · TLS 1.3 · 24ms TTFB",
      },
      {
        layerIndex: 2, // Gateway
        stepTitle: "Rate Limiting & Threat Inspection",
        action: "Gateway evaluates origin headers and applies token-bucket rate limit (max 5 attempts per 15 min per IP).",
        businessImpact: "Blocks automated brute-force attacks and credential stuffing before hitting downstream logic.",
        annotation: "GATEWAY: RATE_OK (4/5 REMAINING)",
      },
      {
        layerIndex: 3, // Auth
        stepTitle: "Timing-Safe Hash Verification",
        action: "Identity service evaluates password against stored hash using timing-safe Argon2id comparison.",
        businessImpact: "Guarantees complete immunity against timing side-channel attacks.",
        annotation: "AUTH: ARGON2ID_VERIFY = PASS",
      },
      {
        layerIndex: 6, // Database
        stepTitle: "Tenant Record & Permissions Query",
        action: "Indexed single-row query fetches user privileges, active organization ID, and MFA challenge status.",
        businessImpact: "Fast indexed index-scan completes in < 3ms without locking tenant tables.",
        annotation: "DB QUERY: SELECT WHERE user_id = $1 [2.1ms]",
      },
      {
        layerIndex: 3, // Auth
        stepTitle: "Encrypted Session Token Issuance",
        action: "Identity service signs an HttpOnly, Secure, SameSite=Strict JWT cookie and logs audit event.",
        businessImpact: "Prevents XSS token theft and eliminates CSRF attack vectors entirely.",
        annotation: "COOKIE: SET-COOKIE __Host-Session; HttpOnly",
      },
      {
        layerIndex: 0, // UI
        stepTitle: "Session Hydrated & Workspace Rendered",
        action: "Browser receives authenticated cookie, hydrates user state, and renders private dashboard.",
        businessImpact: "Sub-200ms total roundtrip delivers an instantaneous, smooth login experience.",
        annotation: "STATUS: 200 OK · SESSION_ACTIVE",
      },
    ],
  },
  {
    id: "checkout",
    name: "Place an Order",
    summary: "Transactional checkout and async background worker dispatch.",
    steps: [
      {
        layerIndex: 0, // UI
        stepTitle: "Shopper Confirms Order",
        action: "Client attaches unique idempotency UUID and dispatches atomic order payload.",
        businessImpact: "Prevents accidental double-clicks from charging customer cards twice.",
        annotation: "POST /api/orders · Idempotency-Key: uuid-v4",
      },
      {
        layerIndex: 2, // Gateway
        stepTitle: "Idempotency & Schema Validation",
        action: "Gateway verifies Zod schema structure and checks cache for existing idempotency key.",
        businessImpact: "Rejects malformed payloads instantly; drops duplicates at the network edge.",
        annotation: "ZOD: VALID · IDEMPOTENCY: CACHE_MISS",
      },
      {
        layerIndex: 3, // Auth
        stepTitle: "Session & RBAC Authorization",
        action: "Validates active customer token and ensures user has permissions to buy on this tenant.",
        businessImpact: "Ensures tenant boundary isolation and prevents unauthorized purchase requests.",
        annotation: "RBAC: TENANT_PERM_VERIFIED",
      },
      {
        layerIndex: 4, // Logic
        stepTitle: "Inventory & Discount Rules",
        action: "Domain engine validates current inventory reserves, applies promo discounts, and calculates tax.",
        businessImpact: "Guarantees pricing consistency and prevents overselling out-of-stock items.",
        annotation: "LOGIC: INVENTORY_RESERVED · TAX_CALC_OK",
      },
      {
        layerIndex: 6, // Database
        stepTitle: "ACID Transaction & Stock Hold",
        action: "PostgreSQL transaction locks sku rows, reserves quantity, and records pending order.",
        businessImpact: "Serializable ACID isolation eliminates race conditions between simultaneous shoppers.",
        annotation: "SQL: BEGIN ... UPDATE inventory ... COMMIT",
      },
      {
        layerIndex: 7, // External
        stepTitle: "Payment Tokenization via Gateway",
        action: "Dispatches payment intent to Paystack / Stripe over circuit-breaker guarded connection.",
        businessImpact: "Zero cardholder data touches our servers, satisfying PCI-DSS compliance.",
        annotation: "PAYMENT: INTENT_CONFIRMED · AUTH_CODE",
      },
      {
        layerIndex: 5, // Workers
        stepTitle: "Asynchronous Queue Dispatch",
        action: "Dispatches async background jobs to BullMQ queue: generates PDF invoice and sends customer email.",
        businessImpact: "Moves heavy background tasks off the critical path, keeping checkout response under 200ms.",
        annotation: "QUEUE: ENQUEUE { job: 'invoice-gen' }",
      },
      {
        layerIndex: 0, // UI
        stepTitle: "Order Confirmed & Live Tracking",
        action: "Shopper sees confirmation page with order receipt and real-time fulfillment webhook listener.",
        businessImpact: "Reassures buyer immediately and drives high post-purchase customer satisfaction.",
        annotation: "STATUS: 201 CREATED · ORDER #8241",
      },
    ],
  },
];

export function ArchitectureExplorer() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);
  const [selectedLayerIdx, setSelectedLayerIdx] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isManualInspection, setIsManualInspection] = useState(false);

  const scenario = SCENARIOS[selectedScenarioIdx];
  const steps = scenario.steps;
  const currentStep = steps[currentStepIdx] || steps[0];
  const activeLayerIdx = isManualInspection ? selectedLayerIdx : currentStep.layerIndex;
  const activeLayer = ARCHITECTURE_LAYERS[activeLayerIdx];

  // Auto-trace playback timer (disabled under reduced motion)
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;

    const timer = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);

    return () => clearInterval(timer);
  }, [isPlaying, prefersReducedMotion, steps.length]);

  const handleScenarioChange = (idx: number) => {
    setSelectedScenarioIdx(idx);
    setCurrentStepIdx(0);
    setIsPlaying(false);
    setIsManualInspection(false);
  };

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setIsManualInspection(false);
      if (currentStepIdx >= steps.length - 1) {
        setCurrentStepIdx(0);
      }
      setIsPlaying(true);
    }
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setIsManualInspection(false);
    setCurrentStepIdx((prev) => (prev + 1) % steps.length);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
    setIsManualInspection(false);
  };

  const handleLayerClick = (idx: number) => {
    setIsPlaying(false);
    setSelectedLayerIdx(idx);
    setIsManualInspection(true);
  };

  const progressPct = steps.length > 1 ? (currentStepIdx / (steps.length - 1)) * 100 : 100;

  return (
    <div className="relative border border-line bg-[var(--surface)] p-4 sm:p-6 lg:p-8 text-[var(--text)] shadow-xs">
      {/* Subtle Corner Registration Marks */}
      <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--ht-blue)]" />
      <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--ht-blue)]" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--ht-blue)]" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--ht-blue)]" />

      {/* Top Workbench Header & Scenario Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--ht-blue)]" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--ht-blue)] font-bold">
              Interactive System Blueprint
            </span>
          </div>
          <p className="text-sm text-[var(--text-2)] mt-1">
            {scenario.summary}
          </p>
        </div>

        {/* Segmented Scenario Tabs */}
        <div
          className="inline-flex items-center border border-line bg-[var(--bg)] p-1 self-start lg:self-auto"
          role="tablist"
          aria-label="Request trace scenarios"
        >
          {SCENARIOS.map((sc, i) => {
            const active = i === selectedScenarioIdx;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleScenarioChange(i)}
                className="font-mono text-xs px-4 py-2 transition-colors cursor-pointer flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
                style={{
                  backgroundColor: active ? "var(--ht-blue)" : "transparent",
                  color: active ? "var(--ht-ivory)" : "var(--text-2)",
                  fontWeight: active ? 600 : 500,
                  minHeight: 38,
                }}
              >
                {sc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified Playback Controls & Step Progress Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 py-3 px-4 bg-[var(--bg)] border border-line">
        <div className="flex flex-wrap items-center gap-2">
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={handlePlayToggle}
              className="flex items-center gap-2 font-mono text-xs font-semibold px-4 py-2 border border-[var(--ht-blue)] bg-[var(--ht-blue)] text-[var(--ht-ivory)] hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
              style={{ minHeight: 38 }}
              aria-label={isPlaying ? "Pause trace animation" : "Play trace animation"}
            >
              <span>{isPlaying ? "⏸" : "▶"}</span>
              <span>{isPlaying ? "Pause" : currentStepIdx > 0 ? "Resume" : "Trace a request"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleStepForward}
            className="font-mono text-xs font-medium px-3.5 py-2 border border-line bg-[var(--surface)] text-[var(--text)] hover:border-[var(--ht-blue)] hover:text-[var(--ht-blue)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
            style={{ minHeight: 38 }}
            aria-label="Advance to next step in trace"
          >
            Step →
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="font-mono text-xs px-3 py-2 text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
            style={{ minHeight: 38 }}
            aria-label="Reset trace to first step"
          >
            Reset
          </button>
        </div>

        {/* Clean Step Counter + Scrubber Bar */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="font-mono text-xs font-semibold text-[var(--text)] whitespace-nowrap">
            {String(currentStepIdx + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
          </span>
          <div className="relative flex-1 sm:w-36 h-1.5 bg-line overflow-hidden">
            <div
              className="h-full bg-[var(--ht-blue)] transition-all duration-300"
              style={{ width: `${Math.max(12, progressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main 2-Column Architectural Stage */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Crisp Responsive 8-Tier Stack with Live Signal Rail */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--text-2)]">
            <span className="font-semibold text-[var(--text)]">System Stack · 08 Tiers</span>
            <span>Select any tier to inspect</span>
          </div>

          <div className="relative pl-6 sm:pl-7 space-y-2">
            {/* Vertical Signal Bus Rail */}
            <div
              className="pointer-events-none absolute left-2 top-3 bottom-3 w-[2px] bg-line"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-2 top-3 w-[2px] bg-[var(--ht-blue)] transition-all duration-300"
              style={{
                height: `calc(${(activeLayerIdx / (ARCHITECTURE_LAYERS.length - 1)) * 100}% - 12px)`,
              }}
              aria-hidden="true"
            />

            {ARCHITECTURE_LAYERS.map((layer, i) => {
              const isActive = activeLayerIdx === i;

              return (
                <div key={layer.id} className="relative">
                  {/* Bus Node Dot */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[22px] sm:-left-[26px] top-1/2 -translate-y-1/2 rounded-full transition-all duration-200"
                    style={{
                      width: isActive ? 12 : 7,
                      height: isActive ? 12 : 7,
                      marginLeft: isActive ? -2.5 : 0,
                      backgroundColor: isActive ? "var(--ht-blue)" : "var(--ht-border-strong)",
                      boxShadow: isActive ? "0 0 0 3px rgba(52, 76, 104, 0.2)" : "none",
                    }}
                  />

                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleLayerClick(i)}
                    className="w-full text-left flex items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 border transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
                    style={{
                      borderColor: isActive ? "var(--ht-blue)" : "var(--line)",
                      backgroundColor: isActive ? "rgba(52, 76, 104, 0.08)" : "var(--bg)",
                      boxShadow: isActive ? "inset 3px 0 0 var(--ht-blue)" : "none",
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="font-mono text-xs font-bold shrink-0"
                        style={{ color: isActive ? "var(--ht-blue)" : "var(--text-2)" }}
                      >
                        {layer.num}
                      </span>
                      <span
                        className="font-mono text-xs sm:text-[13px] uppercase tracking-wide truncate"
                        style={{
                          color: "var(--text)",
                          fontWeight: isActive ? 700 : 500,
                        }}
                      >
                        {layer.name}
                      </span>
                    </div>

                    <span
                      className="hidden sm:inline font-mono text-[11px] uppercase tracking-wide shrink-0"
                      style={{ color: isActive ? "var(--ht-blue)" : "var(--text-2)" }}
                    >
                      {layer.role}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Editorial Specification & Live Trace Dossier */}
        <div
          className="lg:col-span-5 border border-line bg-[var(--bg)] p-5 sm:p-6 border-t-2 border-t-[var(--ht-blue)]"
          role="region"
          aria-live="polite"
          aria-label={
            isManualInspection
              ? `Specification for ${activeLayer.name}`
              : `Trace Step ${currentStepIdx + 1}: ${currentStep.stepTitle}`
          }
        >
          {/* Header Strip */}
          <div className="flex items-center justify-between border-b border-line pb-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--ht-blue)] font-bold">
              {isManualInspection
                ? `Tier ${activeLayer.num} Spec`
                : `Step ${String(currentStepIdx + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`}
            </span>
            <span className="font-mono text-[10px] font-semibold text-[var(--text-2)] border border-line bg-[var(--surface)] px-2 py-0.5 uppercase">
              {isManualInspection ? "Manual Inspection" : scenario.name}
            </span>
          </div>

          {!isManualInspection ? (
            /* ACTIVE TRACE STEP VIEW */
            <div>
              <div className="mt-4">
                <span className="font-mono text-[11px] text-[var(--text-2)] uppercase">
                  Tier {activeLayer.num} · {activeLayer.name}
                </span>
                <h3
                  className="mt-1 text-xl sm:text-2xl text-[var(--text)]"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    lineHeight: 1.12,
                  }}
                >
                  {currentStep.stepTitle}
                </h3>
              </div>

              {/* Execution Details */}
              <div className="mt-4 border-t border-line pt-3.5">
                <p className="font-mono text-[11px] text-[var(--text-2)] uppercase font-semibold">
                  Execution Details
                </p>
                <p className="mt-1.5 text-sm text-[var(--text)] leading-relaxed">
                  {currentStep.action}
                </p>
              </div>

              {/* Business Guarantee Callout */}
              <div className="mt-4 border-l-2 border-[var(--ht-blue)] bg-[var(--surface)] px-3.5 py-3">
                <p className="font-mono text-[11px] text-[var(--ht-blue)] uppercase font-bold">
                  Business Guarantee
                </p>
                <p className="mt-1 text-sm text-[var(--text)] leading-relaxed">
                  {currentStep.businessImpact}
                </p>
              </div>

              {/* Wire Protocol / Packet Annotation */}
              <div className="mt-4 bg-[var(--surface)] border border-line p-3">
                <span className="font-mono text-[10px] text-[var(--text-2)] uppercase block">
                  Wire Annotation
                </span>
                <code className="font-mono text-xs text-[var(--ht-blue)] font-semibold mt-1 block break-all">
                  {currentStep.annotation}
                </code>
              </div>
            </div>
          ) : (
            /* MANUAL TIER DEEP DIVE */
            <div>
              <div className="mt-4">
                <span className="font-mono text-[11px] text-[var(--text-2)] uppercase">
                  Tier {activeLayer.num} · {activeLayer.role}
                </span>
                <h3
                  className="mt-1 text-xl sm:text-2xl text-[var(--text)]"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    lineHeight: 1.12,
                  }}
                >
                  {activeLayer.name}
                </h3>
              </div>

              <div className="mt-4 border-l-2 border-[var(--ht-blue)] bg-[var(--surface)] px-3.5 py-3">
                <p className="font-mono text-[11px] text-[var(--ht-blue)] uppercase font-bold">
                  Architectural Guarantee
                </p>
                <p className="mt-1 text-sm text-[var(--text)] leading-relaxed font-medium">
                  {activeLayer.guarantee}
                </p>
              </div>

              <div className="mt-4 border-t border-line pt-3.5">
                <p className="font-mono text-[11px] text-[var(--text-2)] uppercase font-semibold">
                  Core Responsibilities
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--text)] pl-4 list-disc">
                  {activeLayer.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-line pt-3.5">
                <p className="font-mono text-[11px] text-[var(--text-2)] uppercase font-semibold">
                  Verified Technology Stack
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeLayer.technologies.map((t) => (
                    <span
                      key={t}
                      className="font-mono text-[11px] bg-[var(--surface)] border border-line text-[var(--text)] px-2.5 py-1"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-line pt-3.5">
                <p className="font-mono text-[11px] text-[#9a3412] uppercase font-bold">
                  Guarded Failure Mode
                </p>
                <p className="mt-1 text-xs text-[var(--text-2)] leading-relaxed">
                  {activeLayer.failureModes}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mandatory Caption */}
      <p className="font-mono mt-6 text-xs text-[var(--text-2)]">{layersCaption}</p>
    </div>
  );
}
