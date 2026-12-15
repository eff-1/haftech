"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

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
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const [atContact, setAtContact] = useState(
    () => typeof window !== "undefined" && window.location.pathname === "/contact"
  );

  const cleanNumber = (whatsappNumber || "2348000000000").replace(/[^\d]/g, "");
  const href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(DEFAULT_WA_MESSAGE)}`;

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 220);
  });

  useEffect(() => {
    const target =
      document.getElementById("contact") ||
      document.getElementById("founder-contact");
    if (!target) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setAtContact(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (!visible || atContact) return null;

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0.12}
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{
        opacity: 0.82,
        scale: 0.94,
        y: 0,
      }}
      exit={{ opacity: 0, scale: 0.75, y: 24 }}
      whileHover={{ opacity: 1, scale: 1.04 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="fixed bottom-5 right-5 z-50 cursor-grab active:cursor-grabbing"
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Send a text on WhatsApp"
        className="flex items-center justify-center rounded-full border border-[#25D366]/40 bg-[var(--surface)]/75 p-3 text-[#128C7E] backdrop-blur-md shadow-md transition-colors hover:bg-[var(--surface)]"
      >
        <WhatsAppIcon className="h-5 w-5 shrink-0" />
      </a>
    </motion.div>
  );
}
