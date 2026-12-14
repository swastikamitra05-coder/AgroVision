"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { CROPS, LOCATIONS, cropById } from "@/lib/data/crops";
import type { FarmProfile, Field, Lang } from "@/lib/types";
import { cn, uid } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Button, Card, PageHeader, Photo } from "@/components/ui/primitives";

const SOILS: FarmProfile["soilType"][] = ["alluvial", "black", "red", "laterite", "sandy", "clay"];
const IRR: Field["irrigation"][] = ["drip", "sprinkler", "flood", "rainfed"];

export default function ProfilePage() {
  const { t, lang, setLang, profile, saveProfile, resetDemo } = useStore();
  const [draft, setDraft] = useState<FarmProfile>(profile);
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  const set = <K extends keyof FarmProfile>(key: K, value: FarmProfile[K]) => {
    setSaved(false);
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const setField = (id: string, patch: Partial<Field>) => set("fields", draft.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    const fields = draft.fields.filter((f) => f.name.trim());
    const next = { ...draft, fields };
    saveProfile(next);
    setDraft(next);
    setSaved(true);
  };

  return (
    <form onSubmit={onSave}>
      <PageHeader
        eyebrow={t("pf.eyebrow")}
        title={t("pf.title")}
        subtitle={t("pf.subtitle")}
        actions={
          <Button type="submit" icon={saved && !dirty ? "check" : undefined} disabled={!dirty}>
            {saved && !dirty ? t("common.saved") : t("common.save")}
          </Button>
        }
      />
      {saved && !dirty && (
        <p role="status" className="-mt-4 mb-6 text-sm font-medium text-good">
          {t("pf.savedToast")}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-display text-xl text-forest-950">{t("pf.farmer")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t("pf.name")} value={draft.farmerName} onChange={(v) => set("farmerName", v)} />
            <Input label={t("pf.phone")} value={draft.phone} onChange={(v) => set("phone", v)} type="tel" />
            <Input label={t("pf.village")} value={draft.village} onChange={(v) => set("village", v)} />
            <Input label={t("pf.district")} value={draft.district} onChange={(v) => set("district", v)} />
            <Input label={t("pf.state")} value={draft.state} onChange={(v) => set("state", v)} />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("pf.language")}</span>
              <select className="input" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="bn">বাংলা</option>
              </select>
            </label>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-display text-xl text-forest-950">{t("pf.farm")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("pf.location")}</span>
              <select className="input" value={draft.locationId} onChange={(e) => set("locationId", e.target.value)}>
                {LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}, {l.state}
                  </option>
                ))}
              </select>
            </label>
            <Input label={t("pf.total")} value={String(draft.totalAcres)} type="number" onChange={(v) => set("totalAcres", Math.max(0, Number(v) || 0))} />
            <div className="sm:col-span-2">
              <span className="mb-2 block text-sm font-medium text-ink-soft">{t("pf.soil")}</span>
              <div className="flex flex-wrap gap-2">
                {SOILS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={draft.soilType === s}
                    onClick={() => set("soilType", s)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm font-medium",
                      draft.soilType === s ? "border-forest-900 bg-forest-900 text-ivory" : "border-sand-300 bg-white text-ink-soft hover:border-sage-400",
                    )}
                  >
                    {t(`soil.${s}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Fields */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-forest-950">{t("pf.fields")}</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon="plus"
            onClick={() =>
              set("fields", [
                ...draft.fields,
                { id: uid("f"), name: `Field ${draft.fields.length + 1}`, crop: "wheat", areaAcres: 1, sowingDate: new Date().toISOString().slice(0, 10), irrigation: "rainfed" },
              ])
            }
          >
            {t("pf.addField")}
          </Button>
        </div>
        <div className="space-y-4">
          {draft.fields.map((f) => (
            <Card key={f.id} className="grid gap-4 p-4 md:grid-cols-[7rem_1fr_auto] md:items-start">
              <Photo src={cropById(f.crop).image} alt="" className="hidden h-28 w-28 rounded-2xl md:block" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Input label={t("pf.fieldName")} value={f.name} onChange={(v) => setField(f.id, { name: v })} />
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("common.crop")}</span>
                  <select className="input" value={f.crop} onChange={(e) => setField(f.id, { crop: e.target.value as Field["crop"] })}>
                    {CROPS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.emoji} {t(`crop.${c.id}`)}
                      </option>
                    ))}
                  </select>
                </label>
                <Input label={t("pf.variety")} value={f.variety ?? ""} onChange={(v) => setField(f.id, { variety: v })} />
                <Input label={t("pf.area")} type="number" value={String(f.areaAcres)} onChange={(v) => setField(f.id, { areaAcres: Math.max(0, Number(v) || 0) })} />
                <Input label={t("pf.sowing")} type="date" value={f.sowingDate.slice(0, 10)} onChange={(v) => v && setField(f.id, { sowingDate: new Date(v).toISOString() })} />
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("pf.irrigation")}</span>
                  <select className="input" value={f.irrigation} onChange={(e) => setField(f.id, { irrigation: e.target.value as Field["irrigation"] })}>
                    {IRR.map((i) => (
                      <option key={i} value={i}>
                        {t(`irr.${i}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                onClick={() => set("fields", draft.fields.filter((x) => x.id !== f.id))}
                className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-2 text-sm font-medium text-ink-muted hover:bg-critical/10 hover:text-critical"
              >
                <Icon name="trash" size={16} /> {t("common.remove")}
              </button>
            </Card>
          ))}
        </div>
      </section>

      <Card className="mt-10 flex flex-col items-start justify-between gap-4 border-dashed p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-semibold text-forest-950">{t("pf.reset")}</p>
          <p className="text-sm text-ink-muted">{t("pf.resetBody")}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          icon="refresh"
          onClick={() => {
            if (window.confirm(`${t("pf.reset")}?`)) {
              resetDemo();
              setTimeout(() => window.location.reload(), 80);
            }
          }}
        >
          {t("pf.reset")}
        </Button>
      </Card>
    </form>
  );
}

function Input({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      <input className="input" type={type} value={value} onChange={(e) => onChange(e.target.value)} step={type === "number" ? "0.1" : undefined} />
    </label>
  );
}
