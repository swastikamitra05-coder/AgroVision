"use client";

import Link from "next/link";
import { useState, type ButtonHTMLAttributes, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";
import type { Severity } from "@/lib/types";
import { useT } from "@/lib/store";

/* ---------------- Button ---------------- */

type Variant = "primary" | "secondary" | "ghost" | "light" | "clay";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-forest-900 text-ivory hover:bg-forest-800 shadow-[0_8px_20px_-10px_rgb(29_52_39/0.7)]",
  secondary: "bg-paper text-forest-900 border border-sand-300 hover:border-forest-600 hover:bg-white",
  ghost: "text-forest-900 hover:bg-sand-100",
  light: "bg-ivory text-forest-950 hover:bg-white",
  clay: "bg-clay-500 text-white hover:bg-clay-600",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5",
  md: "h-11 px-5 text-[0.95rem] gap-2",
  lg: "h-13 px-7 text-base gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
    variants[variant],
    sizes[size],
    extra,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; icon?: IconName; iconRight?: IconName }) {
  return (
    <button className={buttonClass(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 16 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 16 : 18} />}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; icon?: IconName; iconRight?: IconName }) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 16 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 16 : 18} />}
    </Link>
  );
}

/* ---------------- Photo (img with graceful fallback) ---------------- */

export function Photo({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-sage-200 via-sand-200 to-olive-300", className)}>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element -- remote photography & data URLs; no optimiser needed
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {failed && (
        <div className="absolute inset-0 grid place-items-center text-forest-700/50">
          <Icon name="leaf" size={36} />
        </div>
      )}
    </div>
  );
}

/* ---------------- Badges ---------------- */

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "sage" | "olive" | "clay" | "dark"; className?: string }) {
  const tones = {
    neutral: "bg-sand-100 text-ink-soft border-sand-200",
    sage: "bg-sage-100 text-forest-800 border-sage-200",
    olive: "bg-olive-300/30 text-olive-700 border-olive-300/60",
    clay: "bg-clay-100 text-clay-600 border-clay-400/30",
    dark: "bg-forest-900 text-ivory border-forest-900",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  const { t } = useT();
  return (
    <Badge tone="clay" className={className}>
      <Icon name="flask" size={12} /> {t("common.demo")}
    </Badge>
  );
}

const severityStyle: Record<Severity, { cls: string; icon: IconName }> = {
  none: { cls: "bg-sage-100 text-good border-sage-300", icon: "check" },
  low: { cls: "bg-olive-300/25 text-olive-700 border-olive-300", icon: "info" },
  moderate: { cls: "bg-clay-100 text-serious border-clay-400/40", icon: "alert" },
  high: { cls: "bg-critical/10 text-critical border-critical/30", icon: "alert" },
};

export function SeverityPill({ severity, className }: { severity: Severity; className?: string }) {
  const { t } = useT();
  const s = severityStyle[severity];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", s.cls, className)}>
      <Icon name={s.icon} size={12} strokeWidth={2} />
      {t(`severity.${severity}`)}
    </span>
  );
}

export function RiskPill({ level }: { level: "low" | "moderate" | "high" }) {
  const { t } = useT();
  const map = { low: "none", moderate: "moderate", high: "high" } as const;
  const s = severityStyle[map[level]];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", s.cls)}>
      <Icon name={s.icon} size={12} strokeWidth={2} />
      {t(`risk.${level}`)}
    </span>
  );
}

/* ---------------- Confidence ring ---------------- */

export function ConfidenceRing({ value, size = 96, label }: { value: number; size?: number; label?: string }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.round(value * 100);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? "Confidence"} ${pct}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--color-sand-200)" strokeWidth="6" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--color-forest-700)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value)}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-2xl leading-none text-forest-950">{pct}%</div>
        {label && <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">{label}</div>}
      </div>
    </div>
  );
}

/* ---------------- Page header ---------------- */

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between animate-fade-up">
      <div className="max-w-2xl">
        <p className="eyebrow mb-2">{eyebrow}</p>
        <h1 className="font-display text-3xl leading-tight text-forest-950 md:text-[2.6rem]">{title}</h1>
        {subtitle && <p className="mt-3 text-ink-soft">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cn("card", className)} {...rest}>
      {children}
    </div>
  );
}

export function EmptyState({ icon = "leaf", children }: { icon?: IconName; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-sand-300 px-6 py-12 text-center text-ink-muted">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-sage-100 text-forest-700">
        <Icon name={icon} />
      </span>
      <div className="max-w-sm text-sm">{children}</div>
    </div>
  );
}
