import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { appendAuditLog, isValidOrigin, verifyCurrentSession } from "@/lib/auth";
import { Project } from "@/lib/schema";
import { readStudioStore, writeStudioStore } from "@/lib/studio-store";

export async function POST(request: Request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const session = await verifyCurrentSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = Project.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const project = parsed.data;
    const store = await readStudioStore();
    const idx = store.projects.findIndex((p) => p.slug === project.slug);
    if (idx >= 0) {
      store.projects[idx] = project;
    } else {
      store.projects.unshift(project);
    }

    const writeRes = await writeStudioStore(store);
    if (!writeRes.ok) {
      return NextResponse.json({ error: writeRes.error }, { status: 500 });
    }

    await appendAuditLog("PROJECT_SAVED", `${idx >= 0 ? "Updated" : "Created"} project '${project.slug}'`);
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/projects");
    revalidatePath(`/work/${project.slug}`);
    revalidatePath(`/projects/${project.slug}`);
    revalidatePath("/founder");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, project, projects: store.projects });
  } catch {
    return NextResponse.json({ error: "Failed saving project" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const session = await verifyCurrentSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Slug parameter required" }, { status: 400 });
  }

  const store = await readStudioStore();
  const prevLen = store.projects.length;
  store.projects = store.projects.filter((p) => p.slug !== slug);
  if (store.projects.length === prevLen) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const writeRes = await writeStudioStore(store);
  if (!writeRes.ok) {
    return NextResponse.json({ error: writeRes.error }, { status: 500 });
  }

  await appendAuditLog("PROJECT_DELETED", `Removed project '${slug}'`);
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/projects");
  revalidatePath("/founder");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, projects: store.projects });
}
