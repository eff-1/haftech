import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { appendAuditLog, isValidOrigin, verifyCurrentSession } from "@/lib/auth";
import { Article } from "@/lib/schema";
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
    const parsed = Article.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid article fields", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const article = {
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    const store = await readStudioStore();
    const idx = store.articles.findIndex((a) => a.slug === article.slug);
    if (idx >= 0) {
      store.articles[idx] = article;
    } else {
      store.articles.unshift(article);
    }

    const writeRes = await writeStudioStore(store);
    if (!writeRes.ok) {
      return NextResponse.json({ error: writeRes.error }, { status: 500 });
    }

    await appendAuditLog(
      "ARTICLE_SAVED",
      `${idx >= 0 ? "Updated" : "Created"} article '${article.slug}' (${article.status})`
    );
    revalidatePath("/insights");
    revalidatePath(`/insights/${article.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, article, articles: store.articles });
  } catch {
    return NextResponse.json({ error: "Failed saving article" }, { status: 500 });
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
    return NextResponse.json({ error: "Slug required" }, { status: 400 });
  }

  const store = await readStudioStore();
  store.articles = store.articles.filter((a) => a.slug !== slug);
  const writeRes = await writeStudioStore(store);
  if (!writeRes.ok) {
    return NextResponse.json({ error: writeRes.error }, { status: 500 });
  }

  await appendAuditLog("ARTICLE_DELETED", `Removed article '${slug}'`);
  revalidatePath("/insights");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true, articles: store.articles });
}
