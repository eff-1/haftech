"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export function ThemedSelect({
  id,
  value,
  options,
  onChange,
  className = "",
}: {
  id?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 bg-[var(--surface)] border border-[var(--ht-border-strong)] px-3 py-2.5 text-left text-sm text-[var(--text)] focus:outline-none focus:border-[var(--ht-blue)] cursor-pointer"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-2)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-auto border border-line bg-[var(--surface)] shadow-md py-1"
          style={{ listStyle: "none", margin: "4px 0 0", padding: "4px 0" }}
        >
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <li key={opt}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer ${
                    selected
                      ? "bg-[var(--ht-blue)] text-[var(--ht-ivory)] font-medium"
                      : "text-[var(--text)] hover:bg-[var(--bg)]"
                  }`}
                >
                  {opt}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function ThemedDatePicker({
  id,
  value,
  min,
  onChange,
}: {
  id?: string;
  value: string;
  min?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const parsed = value ? new Date(`${value}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(parsed.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed.getMonth());

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 bg-[var(--surface)] border border-[var(--ht-border-strong)] px-3 py-2.5 text-left text-sm text-[var(--text)] focus:outline-none focus:border-[var(--ht-blue)] cursor-pointer"
      >
        <span className="truncate font-mono text-xs sm:text-sm">{value}</span>
        <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--text-2)]" />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 w-64 border border-line bg-[var(--surface)] p-3 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="p-1 text-[var(--text-2)] hover:text-[var(--text)] cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="p-1 text-[var(--text-2)] hover:text-[var(--text)] cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {WEEKDAYS.map((w) => (
              <span key={w} className="font-mono text-[10px] text-[var(--text-2)]">
                {w}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <span key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(
                day
              ).padStart(2, "0")}`;
              const disabled = Boolean(min && iso < min);
              const selected = iso === value;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`h-7 w-7 mx-auto font-mono text-xs flex items-center justify-center transition-colors ${
                    disabled
                      ? "text-[var(--text-2)]/35 cursor-not-allowed"
                      : selected
                        ? "bg-[var(--ht-blue)] text-[var(--ht-ivory)] font-semibold cursor-pointer"
                        : "text-[var(--text)] hover:bg-[var(--bg)] cursor-pointer"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
