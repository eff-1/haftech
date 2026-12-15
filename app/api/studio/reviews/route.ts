import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { appendAuditLog, isValidOrigin, verifyCurrentSession } from "@/lib/auth";
import { ClientReview, PartnerBrand } from "@/lib/schema";
import { readStudioStore, writeStudioStore } from "@/lib/studio-store";

const ReviewsPayloadSchema = z.object({
  type: z.enum(["review", "partner"]),
  item: z.union([ClientReview, PartnerBrand]),
});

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
    const parsed = ReviewsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const store = await readStudioStore();
    if (parsed.data.type === "review") {
      const rev = ClientReview.parse(parsed.data.item);
      const idx = store.reviews.findIndex((r) => r.id === rev.id);
      if (idx >= 0) store.reviews[idx] = rev;
      else store.reviews.unshift(rev);
      await appendAuditLog("REVIEW_SAVED", `Saved client review '${rev.company}'`);
    } else {
      const brand = PartnerBrand.parse(parsed.data.item);
      const idx = store.partners.findIndex((p) => p.id === brand.id);
      if (idx >= 0) store.partners[idx] = brand;
      else store.partners.unshift(brand);
      await appendAuditLog("PARTNER_SAVED", `Saved trusted partner '${brand.name}'`);
    }

    const wr = await writeStudioStore(store);
    if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });

    revalidatePath("/");
    return NextResponse.json({ ok: true, reviews: store.reviews, partners: store.partners });
  } catch {
    return NextResponse.json({ error: "Failed saving review/partner" }, { status: 500 });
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
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  if (!type || !id) return NextResponse.json({ error: "Missing parameters" }, { status: 400 });

  const store = await readStudioStore();
  if (type === "review") {
    store.reviews = store.reviews.filter((r) => r.id !== id);
    await appendAuditLog("REVIEW_DELETED", `Removed review '${id}'`);
  } else {
    store.partners = store.partners.filter((p) => p.id !== id);
    await appendAuditLog("PARTNER_DELETED", `Removed partner '${id}'`);
  }

  const wr = await writeStudioStore(store);
  if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: 500 });

  revalidatePath("/");
  return NextResponse.json({ ok: true, reviews: store.reviews, partners: store.partners });
}
