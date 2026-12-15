"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { ClientReview, MediaAsset, PartnerBrand, Project } from "@/lib/schema";

interface ReviewsTabPanelProps {
  reviews: ClientReview[];
  partners: PartnerBrand[];
  projects: Project[];
  media: MediaAsset[];
  busy: boolean;
  onRefresh: () => Promise<void>;
  onFlash: (kind: "ok" | "err", text: string) => void;
}

export function ReviewsTabPanel({
  reviews,
  partners,
  projects,
  media,
  busy,
  onRefresh,
  onFlash,
}: ReviewsTabPanelProps) {
  const [editingReview, setEditingReview] = useState<ClientReview | null>(null);
  const [editingPartner, setEditingPartner] = useState<PartnerBrand | null>(null);
  const [saving, setSaving] = useState(false);

  const saveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    setSaving(true);
    try {
      const res = await fetch("/api/studio/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "review", item: editingReview }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return onFlash("err", json.error || "Failed saving review");
      setEditingReview(null);
      await onRefresh();
      onFlash("ok", "Client review saved & homepage revalidated.");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (type: "review" | "partner", id: string) => {
    if (!confirm(`Delete this ${type}?`)) return;
    const res = await fetch(
      `/api/studio/reviews?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await onRefresh();
      onFlash("ok", `Removed ${type}.`);
    }
  };

  const savePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPartner) return;
    setSaving(true);
    try {
      const res = await fetch("/api/studio/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "partner", item: editingPartner }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return onFlash("err", json.error || "Failed saving brand partner");
      setEditingPartner(null);
      await onRefresh();
      onFlash("ok", "Partner brand saved & marquee updated.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Section 1: Verified Client Reviews */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
              Verified Client Reviews ({reviews.length})
            </h2>
            <p className="text-xs text-[var(--text-2)]">
              Add approved client testimonials in English or German (`DE / EN`) with client avatars. Leave empty to display verified sector spotlights.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingReview({
                id: `rev-${Date.now().toString(36)}`,
                clientName: "",
                role: "",
                company: "",
                location: "Lagos, Nigeria",
                language: "en",
                quote: "",
                translatedQuote: "",
                avatarUrl: "",
                projectSlug: "",
                verified: true,
                published: true,
              })
            }
            className="btn font-mono text-xs uppercase tracking-wider px-4 py-2 cursor-pointer"
          >
            + Add Verified Review
          </button>
        </div>

        {editingReview && (
          <form onSubmit={saveReview} className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="font-mono text-xs font-bold text-[var(--ht-blue)] uppercase">Client Review Editor</span>
              <button type="button" onClick={() => setEditingReview(null)} className="font-mono text-xs cursor-pointer">Close ×</button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Client Full Name</label>
                <input
                  type="text"
                  required
                  value={editingReview.clientName}
                  onChange={(e) => setEditingReview({ ...editingReview, clientName: e.target.value })}
                  placeholder="e.g. Amina Bello"
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Role / Title</label>
                <input
                  type="text"
                  required
                  value={editingReview.role}
                  onChange={(e) => setEditingReview({ ...editingReview, role: e.target.value })}
                  placeholder="e.g. Founder & Creative Director"
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Company</label>
                <input
                  type="text"
                  required
                  value={editingReview.company}
                  onChange={(e) => setEditingReview({ ...editingReview, company: e.target.value })}
                  placeholder="e.g. Raws Apparel"
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">City / Country</label>
                <input
                  type="text"
                  required
                  value={editingReview.location}
                  onChange={(e) => setEditingReview({ ...editingReview, location: e.target.value })}
                  placeholder="e.g. Weimar, Germany"
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Primary Language</label>
                <select
                  value={editingReview.language}
                  onChange={(e) => setEditingReview({ ...editingReview, language: e.target.value as "en" | "de" })}
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                >
                  <option value="en">English (EN)</option>
                  <option value="de">Deutsch (DE)</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Linked Work Case</label>
                <select
                  value={editingReview.projectSlug || ""}
                  onChange={(e) => setEditingReview({ ...editingReview, projectSlug: e.target.value })}
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                >
                  <option value="">None</option>
                  {projects.filter((p) => p.type === "work").map((p) => (
                    <option key={p.slug} value={p.slug}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Avatar Media (Optional)</label>
                <select
                  value={editingReview.avatarUrl || ""}
                  onChange={(e) => setEditingReview({ ...editingReview, avatarUrl: e.target.value })}
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                >
                  <option value="">Monogram Initials</option>
                  {media.map((m) => (
                    <option key={m.id} value={m.url}>{m.filename}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Approved Client Quote (English)</label>
              <textarea
                rows={3}
                required
                value={editingReview.quote}
                onChange={(e) => setEditingReview({ ...editingReview, quote: e.target.value })}
                placeholder="Paste the client's approved quote here..."
                className="w-full bg-[var(--bg)] border border-line p-3 text-xs"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Original German / Alt Language Quote (Optional)</label>
              <textarea
                rows={2}
                value={editingReview.translatedQuote || ""}
                onChange={(e) => setEditingReview({ ...editingReview, translatedQuote: e.target.value })}
                placeholder="Optional German text for bilingual switch..."
                className="w-full bg-[var(--bg)] border border-line p-3 text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingReview.published}
                  onChange={(e) => setEditingReview({ ...editingReview, published: e.target.checked })}
                />
                Publish publicly on homepage
              </label>
              <button type="submit" disabled={busy || saving} className="btn font-mono text-xs px-5 py-2 cursor-pointer">
                {saving ? "Saving..." : "Save Review"}
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="border border-dashed border-line bg-[var(--surface)] p-6 text-xs text-[var(--text-2)]">
            No custom quoted client reviews added yet — the public homepage cleanly displays verified sector delivery cards without inventing fake quotes. Click <strong>+ Add Verified Review</strong> above whenever a client approves their quote.
          </div>
        ) : (
          <div className="grid gap-3">
            {reviews.map((r) => (
              <div key={r.id} className="border border-line bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{r.clientName}</span>
                    <span className="font-mono text-[10px] text-[var(--ht-blue)] uppercase">{r.company} · {r.location}</span>
                    <span className="font-mono text-[10px] border border-line px-1.5 py-0.5 uppercase">
                      {r.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-2)] mt-1 line-clamp-1">&ldquo;{r.quote}&rdquo;</p>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                  <button type="button" onClick={() => setEditingReview(r)} className="btn btn-secondary px-3 py-1.5 cursor-pointer">Edit</button>
                  <button type="button" onClick={() => deleteItem("review", r.id)} className="btn btn-secondary px-2.5 py-1.5 text-[#991b1b] cursor-pointer">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Floating "Trusted By" Motion Marquee Brands */}
      <div className="pt-8 border-t border-line space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
              Trusted By Partner Brands ({partners.length})
            </h2>
            <p className="text-xs text-[var(--text-2)]">Logos shown in the animated floating marquee directly below Client Voices.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingPartner({
                id: `brand-${Date.now().toString(36)}`,
                name: "",
                logoUrl: media[0]?.url || "/brand/partners/deendrip.webp",
                sector: "",
                href: "",
                visible: true,
              })
            }
            className="btn btn-secondary font-mono text-xs uppercase tracking-wider px-4 py-2 cursor-pointer"
          >
            + Add Partner Brand
          </button>
        </div>

        {editingPartner && (
          <form onSubmit={savePartner} className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Brand Name</label>
                <input
                  type="text"
                  required
                  value={editingPartner.name}
                  onChange={(e) => setEditingPartner({ ...editingPartner, name: e.target.value })}
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Sector Label</label>
                <input
                  type="text"
                  required
                  value={editingPartner.sector}
                  onChange={(e) => setEditingPartner({ ...editingPartner, sector: e.target.value })}
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Logo Asset URL</label>
                <input
                  type="text"
                  required
                  value={editingPartner.logoUrl}
                  onChange={(e) => setEditingPartner({ ...editingPartner, logoUrl: e.target.value })}
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Link Path (Optional)</label>
                <input
                  type="text"
                  value={editingPartner.href || ""}
                  onChange={(e) => setEditingPartner({ ...editingPartner, href: e.target.value })}
                  placeholder="/work/deen-drip"
                  className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPartner.visible}
                  onChange={(e) => setEditingPartner({ ...editingPartner, visible: e.target.checked })}
                />
                Visible in marquee
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditingPartner(null)} className="btn btn-secondary font-mono text-xs px-3 py-1.5 cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="btn font-mono text-xs px-4 py-1.5 cursor-pointer">Save Brand</button>
              </div>
            </div>
          </form>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <div key={p.id} className="border border-line bg-[var(--surface)] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-9 w-14 shrink-0 overflow-hidden bg-[var(--bg)] border border-line">
                  <Image src={p.logoUrl} alt={p.name} fill sizes="56px" className="object-contain p-1" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{p.name}</p>
                  <p className="font-mono text-[10px] text-[var(--text-2)] truncate">{p.sector}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] shrink-0">
                <button type="button" onClick={() => setEditingPartner(p)} className="btn btn-secondary px-2 py-1 cursor-pointer">Edit</button>
                <button type="button" onClick={() => deleteItem("partner", p.id)} className="text-[#991b1b] hover:underline px-1 cursor-pointer">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
