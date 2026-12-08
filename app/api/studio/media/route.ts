import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { appendAuditLog, isValidOrigin, verifyCurrentSession } from "@/lib/auth";
import { detectStorageBackend, readStudioStore, writeStudioStore } from "@/lib/studio-store";

export async function POST(request: Request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const session = await verifyCurrentSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const ct = request.headers.get("content-type") || "";
    const store = await readStudioStore();

    // JSON patch for alt text update
    if (ct.includes("application/json")) {
      const { id, altText } = (await request.json()) as { id?: string; altText?: string };
      const item = store.media.find((m) => m.id === id);
      if (!item) return NextResponse.json({ error: "Media not found" }, { status: 404 });
      item.altText = altText || "";
      const wr = await writeStudioStore(store);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });
      await appendAuditLog("MEDIA_UPDATED", `Updated alt text for '${item.filename}'`);
      return NextResponse.json({ ok: true, media: store.media });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file required" }, { status: 400 });
    }

    const allowed = ["image/webp", "image/png", "image/jpeg", "image/svg+xml", "image/avif"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });
    }
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "File size exceeds 4MB limit" }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const safeName = `${Date.now()}-${file.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase()}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    let publicUrl = "";
    let source: "upload" | "blob" = "upload";

    // Use Vercel Blob if token is configured, otherwise write to public/media/uploads/ locally
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blobRes = await fetch(`https://blob.vercel-storage.com/haftech/${safeName}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
          "x-content-type": file.type,
        },
        body: bytes,
      });
      if (!blobRes.ok) {
        return NextResponse.json({ error: "Failed uploading to Blob storage" }, { status: 502 });
      }
      const blobJson = (await blobRes.json()) as { url: string };
      publicUrl = blobJson.url;
      source = "blob";
    } else if (detectStorageBackend() === "local-file") {
      const dir = path.join(process.cwd(), "public", "media", "uploads");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, safeName), bytes);
      publicUrl = `/media/uploads/${safeName}`;
    } else {
      return NextResponse.json(
        { error: "Configure BLOB_READ_WRITE_TOKEN for runtime image uploads in serverless production." },
        { status: 503 }
      );
    }

    const asset = {
      id: `media-${Date.now()}`,
      url: publicUrl,
      filename: safeName,
      altText: altText || safeName,
      format: ext,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
      source,
    };

    store.media.unshift(asset);
    const wr = await writeStudioStore(store);
    if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });

    await appendAuditLog("MEDIA_UPLOADED", `Uploaded '${safeName}' (${file.size} bytes)`);
    return NextResponse.json({ ok: true, asset, media: store.media });
  } catch {
    return NextResponse.json({ error: "Media upload error" }, { status: 500 });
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
  const id = searchParams.get("id");
  const store = await readStudioStore();
  const target = store.media.find((m) => m.id === id);
  if (!target) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }
  if (target.source === "static") {
    return NextResponse.json(
      { error: "Built-in static brand/case assets cannot be deleted from Media Library." },
      { status: 400 }
    );
  }

  // Verify asset is not currently linked to any project or article before removal
  const inUse =
    store.projects.some((p) => p.image?.src === target.url) ||
    store.articles.some((a) => a.coverImage === target.url);
  if (inUse) {
    return NextResponse.json(
      { error: "Asset is referenced by a project or article. Reassign it before deleting." },
      { status: 409 }
    );
  }

  if (target.url.startsWith("/media/uploads/")) {
    const diskPath = path.join(process.cwd(), "public", target.url);
    if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
  }

  store.media = store.media.filter((m) => m.id !== id);
  const wr = await writeStudioStore(store);
  if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });

  await appendAuditLog("MEDIA_DELETED", `Safely removed uploaded media '${target.filename}'`);
  return NextResponse.json({ ok: true, media: store.media });
}
