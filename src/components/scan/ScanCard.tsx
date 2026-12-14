"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { diseaseBySlug } from "@/lib/data/diseases";
import type { Scan } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Photo, SeverityPill } from "@/components/ui/primitives";

export function ScanRow({ scan }: { scan: Scan }) {
  const { t, lang, profile } = useStore();
  const disease = diseaseBySlug(scan.result.primary.slug);
  const field = profile.fields.find((f) => f.id === scan.fieldId);
  return (
    <Link href={`/diagnose/${scan.id}`} className="group flex items-center gap-4 rounded-2xl p-2 transition-colors hover:bg-sand-100">
      <Photo src={scan.image} alt="" className="h-14 w-14 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-forest-950">{disease?.name[lang] ?? scan.result.primary.slug}</p>
        <p className="truncate text-xs text-ink-muted">
          {t(`crop.${scan.crop}`)} · {field?.name ?? t("common.noField")} · {formatDate(scan.createdAt, lang, { day: "numeric", month: "short" })}
        </p>
      </div>
      <SeverityPill severity={scan.result.severity} />
    </Link>
  );
}

export function ScanTile({ scan }: { scan: Scan }) {
  const { t, lang } = useStore();
  const disease = diseaseBySlug(scan.result.primary.slug);
  return (
    <Link href={`/diagnose/${scan.id}`} className="group card overflow-hidden p-1.5 transition-transform hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.1rem]">
        <Photo src={scan.image} alt="" className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-2 top-2">
          <SeverityPill severity={scan.result.severity} className="bg-paper/90" />
        </div>
        {scan.result.mode === "demo" && (
          <span className="absolute right-2 top-2 rounded-full bg-paper/90 px-2 py-0.5 text-[10px] font-bold text-clay-600">DEMO</span>
        )}
      </div>
      <div className="px-2.5 pb-2 pt-3">
        <p className="truncate font-semibold text-forest-950">{disease?.name[lang]}</p>
        <p className="text-xs text-ink-muted">
          {t(`crop.${scan.crop}`)} · {formatDate(scan.createdAt, lang)} · {Math.round(scan.result.primary.confidence * 100)}%
        </p>
      </div>
    </Link>
  );
}
