"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { DISEASES, diseaseBySlug } from "@/lib/data/diseases";
import { Icon } from "@/components/ui/Icon";
import { Badge, ButtonLink, Card, Photo } from "@/components/ui/primitives";

export function DiseaseDetail({ slug }: { slug: string }) {
  const { t, lang } = useStore();
  const d = diseaseBySlug(slug)!;
  const related = DISEASES.filter((x) => x.slug !== d.slug && x.slug !== "healthy" && x.crops.some((c) => d.crops.includes(c))).slice(0, 3);

  return (
    <article className="space-y-6">
      <Link href="/library" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">
        <Icon name="arrowLeft" size={16} /> {t("nav.library")}
      </Link>

      <header className="relative overflow-hidden rounded-[2rem] bg-forest-950 text-ivory">
        <Photo src={d.image} alt="" className="!absolute inset-0 h-full w-full opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/70 to-forest-950/20" />
        <div className="relative px-6 pb-8 pt-28 md:px-10 md:pt-40">
          <div className="flex flex-wrap gap-2">
            <Badge tone="dark" className="!border-white/20 !bg-white/10">
              {t(`type.${d.type}`)}
            </Badge>
            {d.crops.map((c) => (
              <Badge key={c} tone="dark" className="!border-white/20 !bg-transparent">
                {t(`crop.${c}`)}
              </Badge>
            ))}
          </div>
          <h1 className="mt-4 font-display text-4xl font-light md:text-6xl">{d.name[lang]}</h1>
          <p className="mt-2 text-sm italic text-ivory/70">{d.pathogen}</p>
          <p className="mt-5 max-w-2xl text-lg text-ivory/85">{d.summary}</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card className="p-6 md:p-8">
            <h2 className="font-display text-2xl text-forest-950">{t("res.symptoms")}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {d.symptoms.map((s) => (
                <li key={s} className="rounded-2xl bg-sand-100 p-4 text-sm text-ink-soft">
                  {s}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 md:p-8">
            <h2 className="font-display text-2xl text-forest-950">{t("res.treatment")}</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {(["organic", "cultural", "chemical"] as const).map((k) => (
                <section key={k}>
                  <h3 className="eyebrow mb-3">{t(`res.${k}`)}</h3>
                  <ul className="space-y-2.5 text-sm text-ink-soft">
                    {d.treatment[k].map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-olive-500" /> {s}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <p className="mt-6 flex gap-2 rounded-2xl bg-olive-300/20 px-4 py-3 text-xs text-olive-700">
              <Icon name="shield" size={16} className="shrink-0" /> {t("res.chemicalNote")}
            </p>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-6">
            <h2 className="eyebrow">{t("lib.conditions")}</h2>
            <p className="mt-2 text-ink-soft">{d.conditions}</p>
            {d.risk && (
              <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="rounded-2xl bg-sage-100 p-3">
                  <Icon name="thermo" size={18} className="mx-auto text-forest-700" />
                  <div className="mt-1 font-semibold text-forest-950">
                    {d.risk.tempMin}–{d.risk.tempMax} °C
                  </div>
                </div>
                <div className="rounded-2xl bg-sage-100 p-3">
                  <Icon name="droplet" size={18} className="mx-auto text-forest-700" />
                  <div className="mt-1 font-semibold text-forest-950">RH ≥ {d.risk.humidityMin}%</div>
                </div>
              </div>
            )}
          </Card>
          <Card className="p-6">
            <h2 className="eyebrow">{t("res.prevention")}</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              {d.prevention.map((s) => (
                <li key={s} className="flex gap-2">
                  <Icon name="check" size={16} className="mt-0.5 shrink-0 text-good" /> {s}
                </li>
              ))}
            </ul>
          </Card>
          <div className="space-y-2">
            <ButtonLink href={`/assistant?q=${encodeURIComponent(`Tell me how to manage ${d.name.en}.`)}`} icon="chat" className="w-full">
              {t("res.ask")}
            </ButtonLink>
            <ButtonLink href={`/marketplace?for=${d.slug}`} variant="secondary" icon="bag" className="w-full">
              {t("res.shop")}
            </ButtonLink>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-2xl text-forest-950">{t("lib.related")}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/library/${r.slug}`} className="group card flex items-center gap-3 p-2.5 hover:-translate-y-0.5 transition-transform">
                <Photo src={r.image} alt="" className="h-16 w-16 shrink-0 rounded-xl" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-forest-950">{r.name[lang]}</p>
                  <p className="text-xs text-ink-muted">{t(`type.${r.type}`)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
