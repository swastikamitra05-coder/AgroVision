"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { DISEASES } from "@/lib/data/diseases";
import { CROPS } from "@/lib/data/crops";
import type { CropId, DiseaseType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Badge, EmptyState, PageHeader, Photo } from "@/components/ui/primitives";

const TYPES: DiseaseType[] = ["fungal", "bacterial", "viral", "pest", "nutrient"];

export default function LibraryPage() {
  const { t, lang } = useStore();
  const [q, setQ] = useState("");
  const [crop, setCrop] = useState<CropId | "all">("all");
  const [type, setType] = useState<DiseaseType | "all">("all");

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    return DISEASES.filter((d) => d.slug !== "healthy")
      .filter((d) => crop === "all" || d.crops.includes(crop))
      .filter((d) => type === "all" || d.type === type)
      .filter((d) => {
        if (!query) return true;
        const hay = [...Object.values(d.name), d.pathogen, d.summary, ...d.symptoms, ...d.crops].join(" ").toLowerCase();
        return hay.includes(query);
      });
  }, [q, crop, type]);

  return (
    <div>
      <PageHeader eyebrow={t("lib.eyebrow")} title={t("lib.title")} subtitle={t("lib.subtitle")} />

      <div className="sticky top-16 z-20 -mx-4 mb-6 space-y-3 bg-ivory/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <label className="relative block">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input className="input !rounded-full !pl-11" placeholder={t("lib.searchPh")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("common.search")} />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Chip active={crop === "all"} onClick={() => setCrop("all")}>
            {t("common.all")}
          </Chip>
          {CROPS.map((c) => (
            <Chip key={c.id} active={crop === c.id} onClick={() => setCrop(c.id)}>
              {c.emoji} {t(`crop.${c.id}`)}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-sand-300" />
          {TYPES.map((tp) => (
            <Chip key={tp} active={type === tp} onClick={() => setType(type === tp ? "all" : tp)} subtle>
              {t(`type.${tp}`)}
            </Chip>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState icon="search">{t("lib.empty")}</EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((d, i) => (
            <Link
              key={d.slug}
              href={`/library/${d.slug}`}
              className="group card flex flex-col overflow-hidden p-1.5 transition-transform duration-300 hover:-translate-y-1 animate-fade-up"
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem]">
                <Photo src={d.image} alt="" className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute left-3 top-3">
                  <Badge className="bg-paper/90">{t(`type.${d.type}`)}</Badge>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-display text-xl text-forest-950">{d.name[lang]}</h2>
                {lang !== "en" && <p className="text-xs text-ink-muted">{d.name.en}</p>}
                <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{d.summary}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {d.crops.slice(0, 4).map((c) => (
                    <span key={c} className="rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                      {t(`crop.${c}`)}
                    </span>
                  ))}
                  {d.crops.length > 4 && <span className="px-1 text-[11px] text-ink-muted">+{d.crops.length - 4}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children, subtle }: { active: boolean; onClick: () => void; children: React.ReactNode; subtle?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? subtle
            ? "border-olive-500 bg-olive-300/30 text-olive-700"
            : "border-forest-900 bg-forest-900 text-ivory"
          : "border-sand-300 bg-paper text-ink-soft hover:border-sage-400",
      )}
    >
      {children}
    </button>
  );
}
