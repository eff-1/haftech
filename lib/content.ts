import raw from "@/content/projects/projects.json";
import { ProjectFile, type Article, type CmsSettings, type CmsSiteContent, type Project } from "./schema";
import {
  getEffectiveArticles,
  getEffectiveProjects,
  readStudioStore,
} from "./studio-store";

const all: Project[] = ProjectFile.parse(raw).projects; // build fails on invalid data

// Unverified records show only in dev or when the preview flag is on.
export function isPreviewEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_SHOW_UNVERIFIED === "true"
  );
}

export function getAllProjects(): Project[] {
  const showUnverified = isPreviewEnabled();
  return all.filter((p) => (p.visible !== false) && (showUnverified || p.verified));
}

export function getProjects(type?: Project["type"]): Project[] {
  return getAllProjects().filter((p) => !type || p.type === type);
}

export function getProject(slug: string, type?: Project["type"]): Project | undefined {
  return getProjects(type).find((p) => p.slug === slug);
}

// For static parameters generation
export function getAllProjectSlugs(type?: Project["type"]): string[] {
  return getProjects(type).map((p) => p.slug);
}

// Dynamic CMS-backed async helpers (seamlessly reflect Studio Dashboard updates)
export async function getProjectsAsync(type?: Project["type"]): Promise<Project[]> {
  return getEffectiveProjects({ type });
}

export async function getProjectAsync(
  slug: string,
  type?: Project["type"]
): Promise<Project | undefined> {
  const items = await getEffectiveProjects({ type });
  return items.find((p) => p.slug === slug);
}

export async function getArticlesAsync(): Promise<Article[]> {
  return getEffectiveArticles();
}

export async function getArticleAsync(slug: string): Promise<Article | undefined> {
  const articles = await getEffectiveArticles();
  return articles.find((a) => a.slug === slug);
}

export async function getSiteContentAsync(): Promise<CmsSiteContent> {
  const store = await readStudioStore();
  return store.siteContent;
}

export async function getSiteSettingsAsync(): Promise<CmsSettings> {
  const store = await readStudioStore();
  return store.settings;
}
