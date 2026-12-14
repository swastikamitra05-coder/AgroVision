"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { diseaseBySlug } from "@/lib/data/diseases";
import { formatDate, uid } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Badge, Button, ButtonLink, Card, ConfidenceRing, EmptyState, Photo, SeverityPill } from "@/components/ui/primitives";

type Tab = "organic" | "chemical" | "cultural";

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const { t, lang, scans, profile, journal, addJournal } = useStore();
  const [tab, setTab] = useState<Tab>("organic");
  const scan = scans.find((s) => s.id === id);

  if (!scan) {
    return (
      <div className="space-y-6">
        <EmptyState icon="scan">{t("res.notFound")}</EmptyState>
        <div className="flex justify-center">
          <ButtonLink href="/diagnose" icon="scan">
            {t("res.newScan")}
          </ButtonLink>
        </div>
      </div>
    );
  }

  const { result } = scan;
  const disease = diseaseBySlug(result.primary.slug);
  const healthy = result.primary.slug === "healthy";
  const field = profile.fields.find((f) => f.id === scan.fieldId);
  const inJournal = journal.some((j) => j.scanId === scan.id && j.kind === "observation");
  const added = inJournal;

  const askHref = `/assistant?q=${encodeURIComponent(
    healthy
      ? `My ${scan.crop} leaf looks healthy. How do I keep it disease-free this season?`
      : `My ${scan.crop} scan suggests ${disease?.name.en}. How should I manage it?`,
  )}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 animate-fade-up">
        <Link href="/diagnose" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">
          <Icon name="arrowLeft" size={16} /> {t("res.newScan")}
        </Link>
        <span className="text-xs text-ink-muted">
          {formatDate(scan.createdAt, lang, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      {/* Honesty banner */}
      {result.mode === "demo" ? (
        <div role="note" className="flex gap-3 rounded-3xl border border-clay-400/40 bg-clay-100/70 p-4 text-sm text-clay-600 md:p-5">
          <Icon name="flask" size={20} className="mt-0.5 shrink-0" />
          <p>
            <strong className="font-semibold">{t("common.demoMode")} — </strong>
            {t("res.demoBanner")}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-3xl bg-sage-100 px-4 py-3 text-sm text-forest-800">
          <Icon name="shield" size={18} /> {t("res.modelBanner")}: <strong>{result.modelName}</strong>
        </div>
      )}

      {/* Summary */}
      <Card className="grid gap-0 overflow-hidden p-0 md:grid-cols-[1fr_1.2fr]">
        <div className="relative min-h-72 bg-forest-950">
          <Photo src={scan.image} alt="Scanned leaf" className="absolute inset-0 h-full w-full" />
          <div className="absolute left-4 top-4 flex gap-2">
            <Badge tone="dark">{t(`crop.${scan.crop}`)}</Badge>
            {field && <Badge className="bg-paper/90">{field.name}</Badge>}
          </div>
        </div>
        <div className="p-6 md:p-8">
          <p className="eyebrow">{healthy ? t("res.eyebrow") : t("res.likely")}</p>
          <h1 className="mt-2 font-display text-4xl text-forest-950 md:text-5xl">{healthy ? t("res.healthyTitle") : disease?.name[lang]}</h1>
          {!healthy && <p className="mt-1 text-sm italic text-ink-muted">{disease?.pathogen}</p>}
          <p className="mt-4 text-ink-soft">{disease?.summary}</p>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            <ConfidenceRing value={result.primary.confidence} size={112} label={t("common.confidence")} />
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t("common.severity")}</p>
                <SeverityPill severity={result.severity} className="mt-1" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t("res.affected")}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 w-32 overflow-hidden rounded-full bg-sand-200">
                    <div className="h-full rounded-full bg-clay-500" style={{ width: `${Math.round(result.affectedArea * 100)}%` }} />
                  </div>
                  <span className="text-sm font-semibold text-forest-950">{Math.round(result.affectedArea * 100)}%</span>
                </div>
              </div>
            </div>
          </div>

          {scan.note && <p className="mt-6 rounded-2xl bg-sand-100 px-4 py-3 text-sm text-ink-soft">“{scan.note}”</p>}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Treatment */}
          <Card className="p-6">
            <h2 className="font-display text-2xl text-forest-950">{t("res.treatment")}</h2>
            <div role="tablist" className="mt-4 inline-flex rounded-full bg-sand-100 p-1">
              {(["organic", "chemical", "cultural"] as Tab[]).map((k) => (
                <button
                  key={k}
                  role="tab"
                  type="button"
                  aria-selected={tab === k}
                  onClick={() => setTab(k)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${tab === k ? "bg-paper text-forest-950 shadow-soft" : "text-ink-muted hover:text-forest-900"}`}
                >
                  {t(`res.${k}`)}
                </button>
              ))}
            </div>
            <ol className="mt-5 space-y-3" role="tabpanel">
              {disease?.treatment[tab].map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sage-100 text-xs font-bold text-forest-800">{i + 1}</span>
                  <span className="text-ink-soft">{step}</span>
                </li>
              ))}
            </ol>
            {tab === "chemical" && (
              <p className="mt-5 flex gap-2 rounded-2xl bg-olive-300/20 px-4 py-3 text-xs text-olive-700">
                <Icon name="shield" size={16} className="shrink-0" /> {t("res.chemicalNote")}
              </p>
            )}
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="p-6">
              <h2 className="font-display text-xl text-forest-950">{t("res.symptoms")}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                {disease?.symptoms.map((s) => (
                  <li key={s} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-olive-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-6">
              <h2 className="font-display text-xl text-forest-950">{t("res.prevention")}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                {disease?.prevention.map((s) => (
                  <li key={s} className="flex gap-2">
                    <Icon name="check" size={16} className="mt-0.5 shrink-0 text-good" />
                    {s}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        <aside className="space-y-6">
          <Card className="p-6">
            <h2 className="font-display text-xl text-forest-950">{t("res.alternatives")}</h2>
            <ul className="mt-4 space-y-4">
              {result.alternatives.length === 0 && <li className="text-sm text-ink-muted">—</li>}
              {result.alternatives.map((alt) => {
                const d = diseaseBySlug(alt.slug);
                return (
                  <li key={alt.slug}>
                    <Link href={`/library/${alt.slug}`} className="group block">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-forest-950 group-hover:underline">{d?.name[lang] ?? alt.slug}</span>
                        <span className="text-ink-muted">{Math.round(alt.confidence * 100)}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand-200">
                        <div className="h-full rounded-full bg-sage-400" style={{ width: `${Math.max(3, alt.confidence * 100)}%` }} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="space-y-2 p-6">
            <JournalButton
              done={added}
              onAdd={() =>
                addJournal({
                  id: uid("j"),
                  date: new Date().toISOString(),
                  kind: "observation",
                  fieldId: scan.fieldId,
                  scanId: scan.id,
                  title: `${healthy ? t("res.healthyTitle") : disease?.name.en} — ${t(`severity.${result.severity}`)}`,
                  note: `Confidence ${Math.round(result.primary.confidence * 100)}% (${result.mode === "demo" ? "demo" : result.modelName})`,
                })
              }
              label={t("res.addJournal")}
              doneLabel={t("res.addedJournal")}
            />
            <ButtonLink href={askHref} variant="secondary" icon="chat" className="w-full">
              {t("res.ask")}
            </ButtonLink>
            {!healthy && (
              <ButtonLink href={`/marketplace?for=${result.primary.slug}`} variant="secondary" icon="bag" className="w-full">
                {t("res.shop")}
              </ButtonLink>
            )}
            {disease && !healthy && (
              <ButtonLink href={`/library/${disease.slug}`} variant="ghost" iconRight="arrowRight" className="w-full">
                {t("res.readMore")}
              </ButtonLink>
            )}
          </Card>

          {result.notes.length > 0 && (
            <Card className="p-6">
              <h2 className="font-display text-lg text-forest-950">{t("res.analysisNotes")}</h2>
              <ul className="mt-3 space-y-2 text-xs text-ink-muted">
                {result.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
                <li>
                  {t("res.modelBanner")}: {result.modelName}
                </li>
              </ul>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

function JournalButton({ done, onAdd, label, doneLabel }: { done: boolean; onAdd: () => void; label: string; doneLabel: string }) {
  return (
    <Button type="button" className="w-full" icon={done ? "check" : "journal"} disabled={done} onClick={onAdd}>
      {done ? doneLabel : label}
    </Button>
  );
}
