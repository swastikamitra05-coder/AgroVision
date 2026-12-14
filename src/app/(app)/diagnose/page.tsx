"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { CROPS } from "@/lib/data/crops";
import { prepareLeafImage } from "@/lib/image-analysis";
import type { CropId, DiagnosisResult, ImageStats } from "@/lib/types";
import { cn, uid } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Button, Card, PageHeader, Photo } from "@/components/ui/primitives";
import { ScanTile } from "@/components/scan/ScanCard";
import { IMG } from "@/lib/data/images";

const MAX_BYTES = 10 * 1024 * 1024;

export default function DiagnosePage() {
  const { t, profile, scans, addScan, addJournal } = useStore();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);

  const defaultField = profile.fields[0];
  const [crop, setCrop] = useState<CropId>(defaultField?.crop ?? "tomato");
  const [fieldId, setFieldId] = useState<string>(defaultField?.id ?? "");
  const [image, setImage] = useState<{ dataUrl: string; stats: ImageStats } | null>(null);
  const [note, setNote] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file?: File | null) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) return setError(t("diag.errorType"));
    if (file.size > MAX_BYTES) return setError(t("diag.errorSize"));
    try {
      setImage(await prepareLeafImage(file));
    } catch {
      setError(t("diag.errorType"));
    }
  }

  async function analyse() {
    if (!image) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ crop, image: image.dataUrl, stats: image.stats }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const result = (await res.json()) as DiagnosisResult;
      // Short pause so the scanning animation reads as intentional, not a flicker.
      await new Promise((r) => setTimeout(r, 900));
      const id = uid("scan");
      const createdAt = new Date().toISOString();
      addScan({ id, createdAt, crop, fieldId: fieldId || undefined, image: image.dataUrl, note: note.trim() || undefined, result });
      addJournal({ id: uid("j"), date: createdAt, kind: "scan", fieldId: fieldId || undefined, title: `Leaf scan · ${t(`crop.${crop}`)}`, scanId: id, note: note.trim() || undefined });
      router.push(`/diagnose/${id}`);
    } catch {
      setError(t("diag.errorFailed"));
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow={t("diag.eyebrow")} title={t("diag.title")} subtitle={t("diag.subtitle")} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Step 1 */}
          <Card className="p-6">
            <StepTitle n={1} label={t("diag.step1")} />
            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
              {CROPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCrop(c.id)}
                  aria-pressed={crop === c.id}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-xs font-semibold transition-all",
                    crop === c.id ? "border-forest-800 bg-forest-900 text-ivory shadow-soft" : "border-sand-200 bg-white text-forest-900 hover:border-sage-400",
                  )}
                >
                  <span className="text-2xl" aria-hidden>
                    {c.emoji}
                  </span>
                  {t(`crop.${c.id}`)}
                </button>
              ))}
            </div>
          </Card>

          {/* Step 2 */}
          <Card className="p-6">
            <StepTitle n={2} label={t("diag.step2")} />
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => handleFile(e.target.files?.[0])} />
            <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => handleFile(e.target.files?.[0])} />

            {!image ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "mt-4 flex flex-col items-center justify-center rounded-[1.75rem] border-2 border-dashed px-6 py-14 text-center transition-colors",
                  dragging ? "border-forest-600 bg-sage-100" : "border-sand-300 bg-sand-100/50",
                )}
              >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-paper text-forest-700 shadow-soft">
                  <Icon name="leaf" size={28} />
                </span>
                <p className="mt-4 font-display text-xl text-forest-950">{t("diag.drop")}</p>
                <p className="mt-1 text-sm text-ink-muted">{t("diag.or")}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button type="button" icon="upload" onClick={() => fileRef.current?.click()}>
                    {t("diag.browse")}
                  </Button>
                  <Button type="button" variant="secondary" icon="camera" onClick={() => camRef.current?.click()}>
                    {t("diag.camera")}
                  </Button>
                </div>
                <p className="mt-4 text-xs text-ink-muted">{t("diag.formats")}</p>
              </div>
            ) : (
              <div className="mt-4">
                <div className="relative mx-auto aspect-[4/3] max-h-[26rem] overflow-hidden rounded-[1.75rem] bg-forest-950">
                  <Photo src={image.dataUrl} alt="Uploaded leaf" className="h-full w-full [&>img]:object-contain" />
                  {busy && (
                    <div className="absolute inset-0 bg-forest-950/30">
                      <div className="absolute inset-x-0 h-0.5 animate-scan bg-sage-300 shadow-[0_0_24px_6px_rgb(198_210_187/0.7)]" />
                      <div className="absolute inset-x-0 bottom-5 flex justify-center">
                        <span className="glass rounded-full px-4 py-2 text-sm font-semibold text-forest-950">{t("diag.analysing")}</span>
                      </div>
                    </div>
                  )}
                </div>
                {!busy && (
                  <div className="mt-3 flex justify-center">
                    <Button type="button" variant="ghost" size="sm" icon="refresh" onClick={() => fileRef.current?.click()}>
                      {t("diag.replace")}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Step 3 */}
          <Card className="p-6">
            <StepTitle n={3} label={t("diag.step3")} />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("common.field")}</span>
                <select
                  className="input"
                  value={fieldId}
                  onChange={(e) => {
                    setFieldId(e.target.value);
                    const f = profile.fields.find((x) => x.id === e.target.value);
                    if (f) setCrop(f.crop);
                  }}
                >
                  <option value="">{t("common.noField")}</option>
                  {profile.fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} · {t(`crop.${f.crop}`)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("diag.note")}</span>
                <textarea className="input min-h-24 resize-y" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
              </label>
            </div>
          </Card>

          {error && (
            <p role="alert" className="flex items-center gap-2 rounded-2xl bg-critical/10 px-4 py-3 text-sm font-medium text-critical">
              <Icon name="alert" size={18} /> {error}
            </p>
          )}

          <Button type="button" size="lg" className="w-full" icon="sparkle" disabled={!image || busy} onClick={analyse}>
            {busy ? t("diag.analysing") : t("diag.analyse")}
          </Button>
        </div>

        {/* Tips + recent */}
        <aside className="space-y-6">
          <Card className="overflow-hidden p-0">
            <Photo src={IMG.leaf} alt="" className="h-40 w-full" />
            <div className="p-6">
              <h2 className="font-display text-xl text-forest-950">{t("diag.tipsTitle")}</h2>
              <ul className="mt-4 space-y-3 text-sm text-ink-soft">
                {(["diag.tip1", "diag.tip2", "diag.tip3", "diag.tip4"] as const).map((k) => (
                  <li key={k} className="flex gap-3">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-100 text-forest-700">
                      <Icon name="check" size={12} strokeWidth={2.4} />
                    </span>
                    {t(k)}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
          <div className="rounded-3xl border border-clay-400/30 bg-clay-100/60 p-5 text-sm text-clay-600">
            <div className="mb-1 flex items-center gap-2 font-semibold">
              <Icon name="flask" size={16} /> {t("common.demoMode")}
            </div>
            {t("res.demoBanner")}
          </div>
          {scans.length > 0 && (
            <div>
              <h2 className="mb-3 font-display text-xl text-forest-950">{t("diag.recent")}</h2>
              <div className="grid grid-cols-2 gap-3">
                {scans.slice(0, 4).map((s) => (
                  <ScanTile key={s.id} scan={s} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function StepTitle({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-sage-100 font-display text-forest-900">{n}</span>
      <h2 className="font-display text-xl text-forest-950">{label}</h2>
    </div>
  );
}
