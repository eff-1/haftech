"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const DEFAULT_WA_MESSAGE =
  "Hi HafTech, I'd like to discuss a software project with your team.";

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406.016.594.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.281.5-.141.172-.297.375-.422.5-.141.141-.281.297-.125.563.156.266.703 1.156 1.516 1.875 1.047.922 1.922 1.219 2.188 1.359.266.141.422.109.578-.063.156-.172.672-.781.859-1.047.188-.266.359-.219.609-.125.25.094 1.594.75 1.859.891.266.141.453.203.516.313.063.109.063.641-.188 1.344z" />
    </svg>
  );
}

export function FloatingWhatsApp({
  whatsappNumber,
}: {
  whatsappNumber?: string;
}) {
  const [scrollState, setScrollState] = useState({
    visible: false,
    progress: 0, // 0 = parked side circle, 0..1 = scrubbing toward contact, 1 = docked inside contact
  });

  const cleanNumber = (whatsappNumber || "2348128653553").replace(/[^\d]/g, "");
  const href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(DEFAULT_WA_MESSAGE)}`;

  useEffect(() => {
    const updateFromScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight || 800;
      const target =
        document.getElementById("closing-contact") ||
        document.getElementById("contact") ||
        document.getElementById("founder-contact");

      if (!target) {
        setScrollState({ visible: false, progress: 1 });
        return;
      }

      const rect = target.getBoundingClientRect();
      // Start scrubbing smoothly 420px before the contact section enters the bottom of the viewport,
      // and finish docking once the contact section is comfortably in view.
      const startDist = vh + 420;
      const endDist = vh * 0.62;
      const raw = (startDist - rect.top) / Math.max(1, startDist - endDist);
      const progress = Math.max(0, Math.min(1, raw));

      setScrollState({
        visible: y > 180 && progress < 0.99,
        progress,
      });
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, []);

  if (!scrollState.visible) return null;

  const p = scrollState.progress;
  // Banked/tilted slightly in mid-scroll, straightening as it settles
  const bankDeg = -14 * Math.sin(p * Math.PI);
  // Moves gently left and up from bottom-right corner toward the contact CTA row
  const shiftX = -p * 140;
  const shiftY = -p * 110;
  const showLabel = p > 0.35;

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0.12}
      style={{
        transform: `translate3d(${shiftX}px, ${shiftY}px, 0) rotate(${bankDeg}deg)`,
        opacity: 0.82 + p * 0.18,
      }}
      whileHover={{ opacity: 1, scale: 1.04 }}
      className="fixed bottom-5 right-5 z-50 cursor-grab active:cursor-grabbing will-change-transform"
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Send a text on WhatsApp"
        className="flex items-center justify-center gap-1.5 border border-[var(--ht-blue)]/30 backdrop-blur-md shadow-md transition-colors"
        style={{
          backgroundColor: p > 0.45 ? "var(--ht-blue)" : "rgba(250, 249, 246, 0.78)",
          color: p > 0.45 ? "#f7f5f0" : "var(--ht-blue)",
          borderRadius: p > 0.45 ? "2px" : "9999px",
          padding: showLabel ? "8px 16px 8px 14px" : "10px",
          clipPath:
            p > 0.45
              ? "polygon(0% 0%, 90% 0%, 100% 50%, 90% 100%, 0% 100%, 8% 50%)"
              : undefined,
        }}
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        {showLabel && (
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap">
            Send a text
          </span>
        )}
      </a>
    </motion.div>
  );
}
