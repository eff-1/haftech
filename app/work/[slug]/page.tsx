import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAllProjectSlugs, getProjectAsync, getProjectsAsync } from "@/lib/content";
import { resolveProjectImage } from "@/lib/projectImages";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { StatusTag } from "@/components/ui/StatusTag";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContributionMatrix } from "@/components/ui/ContributionMatrix";
import { ImageMask } from "@/components/motion/ImageMask";
import { JsonLd, getBreadcrumbJsonLd, getProjectJsonLd } from "@/components/seo/JsonLd";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = getAllProjectSlugs("work");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectAsync(slug, "work");
  if (!project) return { title: "Work Not Found" };

  const img = resolveProjectImage(project);
  return buildMetadata({
    title: project.seoTitle || `${project.title} — Client Work Case Study`,
    description: project.seoDescription || project.summary,
    path: `/work/${project.slug}`,
    image: img.src,
    imageAlt: img.alt,
    keywords: [project.title, project.category, ...project.technologies, "HafTech"],
  });
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const siteUrl = getSiteUrl();
  const project = await getProjectAsync(slug, "work");

  if (!project) {
    notFound();
  }

  const allWork = await getProjectsAsync("work");
  const currentIndex = allWork.findIndex((p) => p.slug === slug);
  const nextProject = allWork[(currentIndex + 1) % allWork.length];
  const heroImg = resolveProjectImage(project);

  return (
    <article className="wrap section">
      <JsonLd data={getProjectJsonLd(project, siteUrl, "work")} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Work", url: `${siteUrl}/work` },
          { name: project.title, url: `${siteUrl}/work/${project.slug}` },
        ])}
      />
      <Breadcrumbs items={[{ label: "Work", href: "/work" }, { label: project.title }]} />

      <header className="border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="label text-xs">{project.category}</span>
          <StatusTag status={project.status} />
          {!project.verified && (
            <span className="label text-[10px] border border-line px-2 py-0.5 text-[var(--ht-concrete)]">
              Unverified Seed Record
            </span>
          )}
        </div>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--step-5)",
            fontWeight: 500,
            lineHeight: 1.05,
          }}
        >
          {project.title}
        </h1>

        <p className="mt-4 text-[var(--text-2)] max-w-3xl" style={{ fontSize: "var(--step-1)" }}>
          {project.summary}
        </p>

        {project.links?.live ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="btn text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2"
              style={{ minHeight: 42, textDecoration: "none" }}
            >
              <span>Visit Live Platform</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : project.slug === "realtyintel" ? (
          <div className="mt-5 inline-flex items-center gap-2 border border-line bg-surface px-3 py-1.5 text-xs font-mono text-[var(--text-2)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ht-blue)]" aria-hidden="true" />
            Internal company tool · Live walkthrough available on request
          </div>
        ) : null}
      </header>

      {/* Hero preview frame */}
      <div className="my-8">
        <ImageMask aspectRatio="16 / 9" className="border border-line bg-surface">
          <Image
            src={heroImg.src}
            alt={heroImg.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 90vw"
            className="object-cover"
          />
        </ImageMask>
      </div>

      {/* 2-column specifications */}
      <div className="grid gap-8 lg:gap-12 lg:grid-cols-12 items-start mt-10 sm:mt-12 w-full min-w-0">
        {/* Left: Metadata sidebar */}
        <aside className="w-full min-w-0 lg:col-span-4 border-t lg:border-t-0 lg:border-r border-line pt-6 lg:pt-0 lg:pr-8">
          <h2 className="label text-xs mb-4">Project Parameters</h2>
          <dl className="grid gap-4 text-sm" style={{ margin: 0 }}>
            <div>
              <dt className="label text-[11px]">Ownership</dt>
              <dd className="mt-1 font-medium" style={{ margin: 0, color: "var(--text)" }}>
                {project.ownership === "client" ? "Client Mandate" : "HafTech Studio"}
              </dd>
            </div>
            <div>
              <dt className="label text-[11px]">Scope & Roles</dt>
              <dd className="mt-1" style={{ margin: 0, color: "var(--text)" }}>
                {project.roles.join(" · ")}
              </dd>
            </div>
            <div>
              <dt className="label text-[11px]">Technologies</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5" style={{ margin: 0 }}>
                {project.technologies.length > 0 ? (
                  project.technologies.map((t) => (
                    <span
                      key={t}
                      className="label text-[10px] border border-line px-2 py-0.5 bg-surface"
                    >
                      {t}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--text-2)] italic">In verification</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="label text-[11px]">Status Verification</dt>
              <dd className="mt-1 text-xs text-[var(--text-2)]" style={{ margin: 0 }}>
                {project.statusVerifiedOn}
              </dd>
            </div>
          </dl>
        </aside>

        {/* Right: Technical Narrative */}
        <div className="w-full min-w-0 lg:col-span-8 space-y-8">
          <section>
            <h2 className="label text-xs mb-2">Scope &amp; Context</h2>
            <p className="text-[var(--text)] leading-relaxed">
              {project.summary}
            </p>
          </section>

          {(project.problem || project.solution) && (
            <div className="grid gap-4 sm:grid-cols-2">
              {project.problem && (
                <section className="border border-line bg-surface p-5">
                  <h2 className="label text-xs text-[var(--ht-blue)] mb-2">Problem</h2>
                  <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                    {project.problem}
                  </p>
                </section>
              )}
              {project.solution && (
                <section className="border border-line bg-surface p-5">
                  <h2 className="label text-xs text-[var(--ht-blue)] mb-2">Solution</h2>
                  <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                    {project.solution}
                  </p>
                </section>
              )}
            </div>
          )}

          {project.caseStudy && (
            <section className="border border-line bg-surface p-5 sm:p-6 overflow-hidden">
              <h2 className="label text-xs mb-3 text-[var(--ht-blue)]">Architecture & Impact Breakdown</h2>
              <div className="text-sm text-[var(--text-2)] leading-relaxed whitespace-pre-line break-words">
                {project.caseStudy}
              </div>
            </section>
          )}

          <section>
            <h2 className="label text-xs mb-2">Engineering Approach</h2>
            <p className="text-[var(--text-2)] leading-relaxed text-sm">
              {project.engineeringApproach ||
                "Architecture was structured around clear domain boundaries, schema validation at the API edge, and predictable hand-over documentation."}
            </p>
          </section>

          {/* Explicit Contribution Matrix */}
          <ContributionMatrix
            ownership={project.ownership}
            ownerName={project.ownerName}
            contributions={project.contributions}
            verified={project.verified}
          />

          {/* Next project or Contact CTA */}
          <div className="border-t border-line pt-8 flex flex-col sm:flex-row items-baseline justify-between gap-4">
            {nextProject && nextProject.slug !== slug ? (
              <div>
                <span className="label text-xs">Next Case Study</span>
                <p className="mt-1">
                  <Link
                    href={`/work/${nextProject.slug}`}
                    className="font-medium text-[var(--text)] hover:text-[var(--accent)]"
                    style={{ fontFamily: "var(--font-display)", fontSize: "var(--step-2)" }}
                  >
                    {nextProject.title} →
                  </Link>
                </p>
              </div>
            ) : null}

            <div>
              <Link href="/contact" className="btn text-sm">
                Discuss something similar
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

