"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useStore } from "@/lib/store";
import { STAGE_ORDER, cropById, stageFor } from "@/lib/data/crops";
import type { JournalKind } from "@/lib/types";
import { cn, daysBetween, formatDate, uid } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Button, Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { ScanTile } from "@/components/scan/ScanCard";

const KINDS: Array<{ id: JournalKind; icon: IconName }> = [
  { id: "observation", icon: "leaf" },
  { id: "irrigation", icon: "droplet" },
  { id: "fertilizer", icon: "sprout" },
  { id: "spray", icon: "flask" },
  { id: "harvest", icon: "harvest" },
  { id: "scan", icon: "scan" },
];
const kindIcon = (k: JournalKind) => KINDS.find((x) => x.id === k)!.icon;

export default function JournalPage() {
  return (
    <Suspense>
      <Journal />
    </Suspense>
  );
}

function Journal() {
  const { t, lang, journal, scans, profile, addJournal, removeJournal } = useStore();
  const params = useSearchParams();
  const [tab, setTab] = useState<"timeline" | "scans">(params.get("tab") === "scans" ? "scans" : "timeline");
  const [showForm, setShowForm] = useState(params.get("new") === "1");
  const [fieldFilter, setFieldFilter] = useState("all");

  const [form, setForm] = useState({
    kind: "observation" as JournalKind,
    fieldId: profile.fields[0]?.id ?? "",
    title: "",
    note: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const entries = journal.filter((j) => fieldFilter === "all" || j.fieldId === fieldFilter);
  const scanList = scans.filter((s) => fieldFilter === "all" || s.fieldId === fieldFilter);
  const fieldName = (id?: string) => profile.fields.find((f) => f.id === id)?.name;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const now = new Date();
    const date = new Date(`${form.date}T${now.toTimeString().slice(0, 8)}`);
    addJournal({
      id: uid("j"),
      date: date.toISOString(),
      kind: form.kind,
      fieldId: form.fieldId || undefined,
      title: form.title.trim(),
      note: form.note.trim() || undefined,
    });
    setForm((f) => ({ ...f, title: "", note: "" }));
    setShowForm(false);
    setTab("timeline");
  };

  return (
    <div>
      <PageHeader
        eyebrow={t("jr.eyebrow")}
        title={t("jr.title")}
        actions={
          <Button type="button" icon={showForm ? "x" : "plus"} onClick={() => setShowForm((s) => !s)}>
            {showForm ? t("common.cancel") : t("jr.newEntry")}
          </Button>
        }
      />

      {/* Growth stages */}
      <section className="mb-8">
        <h2 className="mb-3 font-display text-xl text-forest-950">{t("jr.growth")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {profile.fields.map((f) => {
            const days = daysBetween(f.sowingDate);
            const stage = stageFor(f.crop, days);
            const stageIdx = STAGE_ORDER.indexOf(stage);
            return (
              <Card key={f.id} className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-forest-950">{f.name}</p>
                    <p className="text-xs text-ink-muted">
                      {cropById(f.crop).emoji} {t(`crop.${f.crop}`)} · {t("dash.dayN")} {days}
                    </p>
                  </div>
                  <span className="rounded-full bg-sage-100 px-2.5 py-1 text-xs font-semibold text-forest-800">{t(`stage.${stage}`)}</span>
                </div>
                <ol className="mt-4 flex items-center gap-1" aria-label={t("jr.growth")}>
                  {STAGE_ORDER.map((s, i) => (
                    <li key={s} className="flex-1" title={t(`stage.${s}`)}>
                      <div className={cn("h-1.5 rounded-full", i <= stageIdx ? "bg-forest-700" : "bg-sand-200")} />
                    </li>
                  ))}
                </ol>
                <div className="mt-1.5 flex justify-between text-[10px] text-ink-muted">
                  <span>{t("stage.sowing")}</span>
                  <span>{t("stage.harvest")}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* New entry form */}
      {showForm && (
        <Card className="mb-8 p-6 animate-fade-up">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <span className="mb-2 block text-sm font-medium text-ink-soft">{t("jr.kind")}</span>
              <div className="flex flex-wrap gap-2">
                {KINDS.filter((k) => k.id !== "scan").map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, kind: k.id }))}
                    aria-pressed={form.kind === k.id}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium",
                      form.kind === k.id ? "border-forest-900 bg-forest-900 text-ivory" : "border-sand-300 bg-white text-ink-soft",
                    )}
                  >
                    <Icon name={k.icon} size={15} /> {t(`jr.kind.${k.id}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("jr.titleField")}</span>
                <input required className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} maxLength={120} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("common.field")}</span>
                <select className="input" value={form.fieldId} onChange={(e) => setForm((f) => ({ ...f, fieldId: e.target.value }))}>
                  <option value="">{t("common.noField")}</option>
                  {profile.fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("jr.date")}</span>
                <input type="date" className="input" value={form.date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("jr.note")}</span>
              <textarea className="input min-h-20" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} maxLength={600} />
            </label>
            <div className="flex justify-end">
              <Button type="submit" icon="check" disabled={!form.title.trim()}>
                {t("common.save")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabs + filter */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div role="tablist" className="inline-flex rounded-full bg-sand-100 p-1">
          {(["timeline", "scans"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", tab === k ? "bg-paper text-forest-950 shadow-soft" : "text-ink-muted")}
            >
              {k === "timeline" ? t("jr.timeline") : `${t("jr.scans")} (${scanList.length})`}
            </button>
          ))}
        </div>
        <select className="input !w-auto !rounded-full" value={fieldFilter} onChange={(e) => setFieldFilter(e.target.value)} aria-label={t("common.field")}>
          <option value="all">{t("jr.allFields")}</option>
          {profile.fields.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      {tab === "timeline" ? (
        entries.length === 0 ? (
          <EmptyState icon="journal">{t("jr.empty")}</EmptyState>
        ) : (
          <ol className="relative space-y-4 border-l border-sand-300 pl-6 md:pl-8">
            {entries.map((j) => (
              <li key={j.id} className="relative">
                <span className="absolute -left-[2.15rem] top-4 grid h-8 w-8 place-items-center rounded-full border-4 border-ivory bg-sage-200 text-forest-800 md:-left-[2.65rem]">
                  <Icon name={kindIcon(j.kind)} size={14} />
                </span>
                <Card className="group p-4 md:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-olive-700">
                        {t(`jr.kind.${j.kind}`)} · {formatDate(j.date, lang, { day: "numeric", month: "short", year: "numeric" })}
                        {fieldName(j.fieldId) && <span className="text-ink-muted"> · {fieldName(j.fieldId)}</span>}
                      </p>
                      <p className="mt-1 font-semibold text-forest-950">{j.title}</p>
                      {j.note && <p className="mt-1 text-sm text-ink-soft">{j.note}</p>}
                      {j.scanId && scans.some((s) => s.id === j.scanId) && (
                        <Link href={`/diagnose/${j.scanId}`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline">
                          {t("res.eyebrow")} <Icon name="arrowRight" size={14} />
                        </Link>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeJournal(j.id)}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-muted opacity-60 hover:bg-sand-100 hover:text-critical hover:opacity-100"
                      aria-label={t("common.remove")}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )
      ) : scanList.length === 0 ? (
        <EmptyState icon="scan">{t("dash.noScans")}</EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {scanList.map((s) => (
            <ScanTile key={s.id} scan={s} />
          ))}
        </div>
      )}
    </div>
  );
}
