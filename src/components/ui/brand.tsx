"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="var(--color-forest-900)" />
      <path d="M9 22c0-7.5 4.8-12.6 14-13.4-.7 9.3-6 13.4-14 13.4Z" fill="var(--color-sage-300)" />
      <path d="M9.5 21.5 18 13" stroke="var(--color-forest-900)" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="21.5" cy="21.5" r="2.2" fill="var(--color-clay-400)" />
    </svg>
  );
}

export function Logo({ href = "/", light = false, className }: { href?: string; light?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label="AgroVision home">
      <LogoMark className="h-8 w-8" />
      <span className={cn("font-display text-[1.35rem] font-medium tracking-tight", light ? "text-ivory" : "text-forest-950")}>
        Agro<span className="italic text-olive-500">Vision</span>
      </span>
    </Link>
  );
}

const LANGS: Array<{ id: Lang; label: string; short: string }> = [
  { id: "en", label: "English", short: "EN" },
  { id: "hi", label: "हिन्दी", short: "हि" },
  { id: "bn", label: "বাংলা", short: "বা" },
];

export function LanguageSwitcher({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  const { lang, setLang } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const current = LANGS.find((l) => l.id === lang)!;
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Change language"
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors",
          light ? "border-white/25 text-ivory hover:bg-white/10" : "border-sand-300 bg-paper text-forest-900 hover:border-forest-600",
        )}
      >
        <Icon name="globe" size={16} />
        {compact ? current.short : current.label}
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-2xl border border-sand-200 bg-paper p-1 shadow-lift animate-fade-up">
          {LANGS.map((l) => (
            <li key={l.id}>
              <button
                type="button"
                role="option"
                aria-selected={l.id === lang}
                onClick={() => {
                  setLang(l.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-sand-100",
                  l.id === lang && "bg-sage-100 font-semibold text-forest-900",
                )}
              >
                {l.label}
                {l.id === lang && <Icon name="check" size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Decorative organic blob used behind imagery. */
export function Blob({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M44.7,-58.6C56.6,-47.7,63.5,-31.7,67.2,-14.8C70.9,2.1,71.4,19.9,63.9,33.5C56.4,47.1,40.9,56.5,24.4,62.7C7.9,68.9,-9.6,71.9,-25.4,67.1C-41.2,62.3,-55.3,49.7,-63.6,34C-71.9,18.3,-74.4,-0.5,-69.2,-16.8C-64,-33.1,-51.1,-46.9,-36.4,-57.4C-21.7,-67.9,-5.2,-75.1,10.3,-73.3C25.8,-71.5,32.8,-69.5,44.7,-58.6Z"
        transform="translate(100 100)"
      />
    </svg>
  );
}
