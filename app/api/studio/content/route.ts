import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { appendAuditLog, isValidOrigin, verifyCurrentSession } from "@/lib/auth";
import { CmsSiteContent } from "@/lib/schema";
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
    const parsed = CmsSiteContent.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid site content fields", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = await readStudioStore();
    store.siteContent = parsed.data;
    const writeRes = await writeStudioStore(store);
    if (!writeRes.ok) {
      return NextResponse.json({ error: writeRes.error }, { status: 500 });
    }

    await appendAuditLog("CONTENT_UPDATED", "Updated website SEO, hero, CTA, and service overrides");
    revalidatePath("/");
    revalidatePath("/services");

    return NextResponse.json({ ok: true, siteContent: store.siteContent });
  } catch {
    return NextResponse.json({ error: "Failed saving content" }, { status: 500 });
  }
}
