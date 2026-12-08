import type { FaqItem } from "@/lib/schema";

export interface ServiceLanding {
  slug: string;
  navTitle: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  headline: string;
  overview: string;
  audience: string;
  problemsSolved: string[];
  technologies: string[];
  approachSummary: string;
  relatedProjectSlugs: string[];
  faqs: FaqItem[];
}

export const SERVICE_LANDINGS: ServiceLanding[] = [
  {
    slug: "web-development",
    navTitle: "Web Development",
    title: "Web Development Services",
    seoTitle: "Web Development Company in Nigeria & Lagos — Fast, Modern Web Apps",
    seoDescription:
      "HafTech is a web development company in Lagos, Nigeria building fast, accessible web applications, digital storefronts, and portals with Next.js, React, and TypeScript.",
    headline: "Fast, accessible web development engineered for conversion and longevity.",
    overview:
      "HafTech designs and develops modern web applications, marketing platforms, and digital storefronts for startups and established businesses across Lagos, Nigeria, and remote international teams. Rather than heavy templates, we write structured, accessible frontend architectures grounded in Next.js, React, and TypeScript.",
    audience: "Funded startups, Nigerian SMEs, e-commerce brands, and remote technical teams.",
    problemsSolved: [
      "Slow, template-bloated websites that drop mobile visitors on Nigerian and global networks.",
      "Storefronts locked inside social-media DMs without structured product search or order routing.",
      "Unmaintainable frontend codebases that block new product iterations or SEO performance.",
      "Broken responsive layouts between low-end mobile screens and wide desktop displays.",
    ],
    technologies: [
      "Next.js (App Router)",
      "React & TypeScript",
      "Vue 3",
      "Tailwind CSS",
      "Cloudinary & Next Image Optimization",
      "Core Web Vitals & Semantic HTML",
    ],
    approachSummary:
      "We scope information architecture and user journeys in Discover, map data contracts and design tokens in Architect, build responsive accessible components iteratively in Engineer, and ship production-optimized builds with Core Web Vitals checks in Deliver.",
    relatedProjectSlugs: ["deen-drip", "raws-apparel", "blessing-poultries", "kranich-immobilien"],
    faqs: [
      {
        question: "How long does custom website development in Lagos take with HafTech?",
        answer:
          "Focused business platforms and digital storefronts typically take 4 to 6 weeks from Discover to production launch, depending on payment gateway, inventory, and CMS requirements.",
      },
      {
        question: "Can you integrate Paystack, Flutterwave, or WhatsApp ordering workflows?",
        answer:
          "Yes. We regularly build Paystack and Flutterwave checkout flows as well as direct prefilled WhatsApp inquiry workflows for Nigerian commerce brands.",
      },
      {
        question: "Do you work with international clients remotely?",
        answer:
          "Yes. While founded in Nigeria (WAT / UTC+1), we collaborate remotely with clients across Europe, North America, and Africa with clear written milestones.",
      },
    ],
  },
  {
    slug: "custom-software",
    navTitle: "Custom Software",
    title: "Custom Software Development",
    seoTitle: "Custom Software Development in Nigeria — Tailor-Made Business Systems",
    seoDescription:
      "Custom software development company in Nigeria building internal tools, operational dashboards, and ERP platforms tailored around your exact business workflow.",
    headline: "Bespoke operational software shaped around how your business actually operates.",
    overview:
      "Off-the-shelf SaaS tools often force growing teams into awkward spreadsheets and manual workarounds. HafTech builds tailor-made operational portals, internal enterprise tools, buyer pipelines, and ERP modules built specifically around your domain logic and reporting needs.",
    audience: "Real-estate agencies, logistics teams, healthcare/agricultural operations, and multi-department businesses.",
    problemsSolved: [
      "Critical operational workflows fragmented across spreadsheets, chat threads, and disconnected tools.",
      "No role-based visibility or audit trails across internal staff, managers, and external partners.",
      "Manual status updates, inventory errors, and slow customer lead follow-up.",
      "Recurring per-seat licensing costs on rigid software that still misses core local workflows.",
    ],
    technologies: [
      "Next.js & React",
      "Node.js & Express",
      "PostgreSQL & Supabase",
      "Role-Based Access Control (RBAC)",
      "TypeScript End-to-End",
      "Docker & Cloud Hosting",
    ],
    approachSummary:
      "We shadow your current manual workflow first during Discover, normalize entities and permissions in Architect, deliver testable operational modules sprint by sprint in Engineer, and provide clean handover runbooks in Deliver.",
    relatedProjectSlugs: ["realtyintel", "axiora", "auth-dashboard-system"],
    faqs: [
      {
        question: "Do we own the source code of custom software built by HafTech?",
        answer:
          "Yes. Client engagements are delivered under explicit ownership terms with full repository hand-over and operational documentation.",
      },
      {
        question: "Can custom software replace existing Excel or Google Sheet trackers?",
        answer:
          "Yes. We migrate structured data models from spreadsheets into transactional PostgreSQL schemas with validation, search, and permission boundaries.",
      },
    ],
  },
  {
    slug: "saas-development",
    navTitle: "SaaS Development",
    title: "SaaS Product Development",
    seoTitle: "SaaS Development Company for Startups — MVP to Multi-Tenant Scale",
    seoDescription:
      "Full-stack SaaS development company helping startup founders take software products from architecture blueprint to scalable multi-tenant launch.",
    headline: "Multi-tenant SaaS products engineered without rewrite debt.",
    overview:
      "Building a SaaS product requires more than shipping a landing page and login screen. HafTech partners with startups and founders in Nigeria and worldwide to design tenant boundaries, subscription billing, event-driven onboarding, and fast interactive workspaces from version one.",
    audience: "Startup founders building MVPs, B2B SaaS teams, and studio-incubated platforms.",
    problemsSolved: [
      "Early MVPs rushed into brittle codebases that require full rewrites once paying tenants arrive.",
      "Unclear multi-tenant isolation risking cross-account data leaks.",
      "Disjointed billing, webhooks, and customer retention workflows.",
      "Over-engineered microservices slowing down early founder velocity.",
    ],
    technologies: [
      "Next.js & TypeScript",
      "PostgreSQL Multi-Tenancy",
      "Node.js Workers",
      "JWT & Session Auth",
      "Redis Queues",
      "Stripe / Paystack Billing",
    ],
    approachSummary:
      "We validate core product mechanics and scope tightly in Discover, enforce database-level tenant integrity in Architect, ship inspectable staging builds weekly in Engineer, and monitor production telemetry in Deliver.",
    relatedProjectSlugs: ["retention-saas", "cahootz", "buildrift", "axiora"],
    faqs: [
      {
        question: "Should startups start with microservices or a modular monolith for a SaaS MVP?",
        answer:
          "Unless workload profiles demand otherwise, we start with a cleanly modularized full-stack architecture and clear domain boundaries so you move fast without distributed operations overhead.",
      },
      {
        question: "Can HafTech act as the technical build partner for non-technical founders?",
        answer:
          "Yes. Every stage ends with a plain-English scope document, architecture outline, or working staging preview you can test directly.",
      },
    ],
  },
  {
    slug: "backend-engineering",
    navTitle: "Backend Engineering",
    title: "Backend Engineering & Systems",
    seoTitle: "Backend Engineering Services — Scalable APIs, Auth & Database Architecture",
    seoDescription:
      "Senior backend engineering in Node.js, TypeScript, PHP, Python, and PostgreSQL. Resilient data modeling, real-time sockets, RBAC security, and cloud infrastructure.",
    headline: "Predictable data models, auth boundaries, and resilient server runtimes.",
    overview:
      "Interfaces change constantly; data models and backend contracts carry the business forward. HafTech engineers production backends featuring relational database normalization, role-based access control, idempotent webhook processing, and real-time messaging infrastructure.",
    audience: "Product teams scaling existing apps, mobile-first platforms, and data-heavy web software.",
    problemsSolved: [
      "Unindexed database queries slowing down dashboards as user counts grow.",
      "Race conditions in order checkout, webhook retries, or ledger state updates.",
      "Weak authentication or missing server-side permission checks across endpoints.",
      "Unreliable background notification queues and real-time socket disconnections.",
    ],
    technologies: [
      "Node.js & Express",
      "PostgreSQL & MySQL",
      "MongoDB & Firebase",
      "Redis",
      "Socket.IO & WebSockets",
      "AWS, Render & Docker",
    ],
    approachSummary:
      "We audit current bottlenecks and failure modes in Discover, model schemas and failure recovery paths in Architect, build typed contract-tested services in Engineer, and document deployment & monitoring in Deliver.",
    relatedProjectSlugs: ["auth-dashboard-system", "chat-app-v2", "wahalacheck"],
    faqs: [
      {
        question: "Do you strengthen security and authentication on existing backends?",
        answer:
          "Yes. We audit session handling, password hashing, RBAC middleware, rate limits, and database constraints cleanly.",
      },
      {
        question: "What databases do you work with in production?",
        answer:
          "Primarily PostgreSQL (including Supabase and Neon), alongside MongoDB, MySQL, Firebase Firestore, and Redis where real-time or queue patterns call for them.",
      },
    ],
  },
  {
    slug: "business-automation",
    navTitle: "Business Automation",
    title: "Business Automation & AI Workflows",
    seoTitle: "Business Automation Services — WhatsApp, Telegram & Internal Workflow Systems",
    seoDescription:
      "Automate repetitive customer follow-ups, reporting, notifications, and multi-channel business workflows with custom software in Nigeria and remotely.",
    headline: "Repetitive workflows handed to reliable software — with human oversight where it counts.",
    overview:
      "Growing operations spend dozens of hours weekly copying order details, replying to repetitive inquiries, and chasing lifecycle follow-ups across WhatsApp, email, and internal tools. HafTech builds deterministic and AI-assisted automation bridges that connect your communication channels cleanly to your core database.",
    audience: "E-commerce operators, service companies, real-estate teams, and customer operations leads.",
    problemsSolved: [
      "Leads cooling off while waiting for manual human follow-ups across WhatsApp or email.",
      "Copy-paste errors transferring order requests or buyer notes into tracking tools.",
      "No centralized audit trail when external webhooks or bot messages fire.",
      "Fragile no-code zaps failing silently on edge-case formatting.",
    ],
    technologies: [
      "Node.js Workflow Workers",
      "WhatsApp & Telegram Bot APIs",
      "AI / LLM Agent Guardrails",
      "Resend & Email Pipelines",
      "Event Webhooks",
      "PostgreSQL State Machines",
    ],
    approachSummary:
      "We map manual bottlenecks and edge exceptions in Discover, design idempotent event state machines with human review gates in Architect, ship monitored workers in Engineer, and hand over alert dashboards in Deliver.",
    relatedProjectSlugs: ["retention-saas", "wahalacheck", "raws-apparel"],
    faqs: [
      {
        question: "Can automation keep a human approval step before messaging customers?",
        answer:
          "Yes. We build explicit human-in-the-loop review gates and audit logs whenever high-stakes outbound communication or billing actions occur.",
      },
      {
        question: "Do you build custom Telegram and WhatsApp automation bots?",
        answer:
          "Yes — from utility reporting bots like WahalaCheck to structured customer onboarding and re-engagement triggers.",
      },
    ],
  },
  {
    slug: "api-development",
    navTitle: "API Development",
    title: "API Development & Third-Party Integrations",
    seoTitle: "API Development & Payment Integration Services — REST, Webhooks & SDKs",
    seoDescription:
      "Design and engineer documented REST and GraphQL APIs, Paystack/Flutterwave payment flows, third-party data merges, and secure webhook consumers.",
    headline: "Clean system contracts connecting your apps, payments, and external platforms.",
    overview:
      "Reliable APIs keep web apps, mobile apps, payment providers, and third-party services synchronized. HafTech designs schema-validated REST APIs, multi-source search pipelines, and idempotent payment and webhook integrations that fail gracefully and remain clear for frontend or partner teams.",
    audience: "Cross-platform web/mobile products, commerce stores, and partner SaaS integrations.",
    problemsSolved: [
      "Inconsistent API error responses breaking mobile or frontend client state.",
      "Duplicate webhook events creating double orders or mismatched payment statuses.",
      "Slow multi-API queries combining internal database records with external services.",
      "Zero schema validation leaving database integrity exposed to malformed requests.",
    ],
    technologies: [
      "REST & GraphQL Contracts",
      "Zod & Runtime Validation",
      "Paystack / Flutterwave",
      "Pinterest & Social Data APIs",
      "Cloudinary Media Pipelines",
      "OAuth2 / JWT Security",
    ],
    approachSummary:
      "We specify request/response schemas and idempotency keys before writing endpoints, enforce strict validation at the API boundary, test edge timeouts cleanly, and deliver documented endpoint contracts.",
    relatedProjectSlugs: ["raws-apparel", "auth-dashboard-system", "deen-drip"],
    faqs: [
      {
        question: "How do you protect APIs against abuse and duplicate charges?",
        answer:
          "Every critical mutation uses strict schema validation, rate limiting, cryptographic webhook signature verification, and idempotent transaction keys.",
      },
      {
        question: "Can you merge multiple external APIs with an internal database?",
        answer:
          "Yes. For example, Raws Apparel unifies Firebase Firestore records with Pinterest API discovery behind normalized search contracts.",
      },
    ],
  },
];

export function getServiceLanding(slug: string): ServiceLanding | undefined {
  return SERVICE_LANDINGS.find((s) => s.slug === slug);
}
