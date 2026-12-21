import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Hero } from "@/components/sections/Hero";
import { buildMetadata } from "@/lib/seo";
import { readStudioStore } from "@/lib/studio-store";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "HafTech — Software Development Company in Lagos, Nigeria & Global Studio",
  description:
    "Software development company in Nigeria (Lagos) engineering custom software, SaaS platforms, web applications, backend systems, and business automation for startups and global teams.",
  path: "/",
  keywords: [
    "HafTech",
    "software development company in Nigeria",
    "software development company in Lagos",
    "web development company in Nigeria",
    "SaaS development company",
    "custom software development",
  ],
});

const Philosophy = dynamic(() => import("@/components/sections/Philosophy").then((m) => m.Philosophy));
const Capabilities = dynamic(() => import("@/components/sections/Capabilities").then((m) => m.Capabilities));
const ProjectShowcase = dynamic(() => import("@/components/showcase/ProjectShowcase").then((m) => m.ProjectShowcase));
const Visualization = dynamic(() => import("@/components/sections/Visualization").then((m) => m.Visualization));
const Methodology = dynamic(() => import("@/components/sections/Methodology").then((m) => m.Methodology));
const FounderIntro = dynamic(() => import("@/components/sections/FounderIntro").then((m) => m.FounderIntro));
const TrustedReviews = dynamic(() => import("@/components/sections/TrustedReviews").then((m) => m.TrustedReviews));
const ClosingCta = dynamic(() => import("@/components/sections/ClosingCta").then((m) => m.ClosingCta));

export default async function Home() {
  const store = await readStudioStore();

  return (
    <>
      <Hero />
      <Philosophy />
      <Capabilities />
      <ProjectShowcase />
      <div className="hidden lg:block">
        <Visualization />
      </div>
      <Methodology />
      <FounderIntro />
      <TrustedReviews reviews={store.reviews} partners={store.partners} />
      <ClosingCta />
    </>
  );
}