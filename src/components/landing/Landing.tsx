"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { IMG } from "@/lib/data/images";
import { CROPS } from "@/lib/data/crops";
import { DISEASES } from "@/lib/data/diseases";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Blob, LogoMark, Logo } from "@/components/ui/brand";
import { ButtonLink, Photo } from "@/components/ui/primitives";
import { MarketingNav } from "./MarketingNav";
import type { DictKey } from "@/lib/i18n/dictionaries";

export function Landing() {
  const { t } = useStore();

  return (
    <div className="overflow-x-clip">
      <MarketingNav />

      {/* ---------------- HERO ---------------- */}
      <section className="relative grain pt-28 pb-16 md:pt-36 md:pb-24">
        <Blob className="pointer-events-none absolute -left-40 top-10 h-[34rem] w-[34rem] text-sage-200/60" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-fade-up">
            <p className="eyebrow mb-6 inline-flex items-center gap-2">
              <span className="h-px w-8 bg-olive-500" />
              {t("landing.eyebrow")}
            </p>
            <h1 className="font-display text-[2.9rem] leading-[1.02] font-light text-forest-950 sm:text-6xl lg:text-[5.2rem]">
              {t("landing.title1")}{" "}
              <em className="font-normal italic text-forest-700">{t("landing.title2")}</em>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft">{t("landing.subtitle")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/diagnose" size="lg" icon="scan">
                {t("landing.ctaPrimary")}
              </ButtonLink>
              <ButtonLink href="/dashboard" size="lg" variant="secondary" iconRight="arrowRight">
                {t("landing.ctaSecondary")}
              </ButtonLink>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-sand-300/70 pt-7">
              {[
                [String(DISEASES.length - 1), t("landing.stat1")],
                ["3", t("landing.stat2")],
                ["7", t("landing.stat3")],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="font-display text-4xl text-forest-900">{n}</dt>
                  <dd className="mt-1 text-sm leading-snug text-ink-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Visual composition */}
          <div className="relative mx-auto w-full max-w-[34rem] animate-fade-up [animation-delay:120ms]">
            <div className="relative ml-auto aspect-[4/5] w-[82%] overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] shadow-lift">
              <Photo src={IMG.heroField} alt="Young maize rows in morning light" className="h-full w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/35 via-transparent to-transparent" />
              {/* scanning line */}
              <div className="absolute inset-x-6 top-0 h-full">
                <div className="absolute inset-x-0 h-px animate-scan bg-gradient-to-r from-transparent via-ivory to-transparent shadow-[0_0_18px_4px_rgb(246_242_234/0.5)]" />
              </div>
            </div>
            <div className="absolute -left-2 bottom-10 aspect-square w-[42%] overflow-hidden rounded-full border-[6px] border-ivory shadow-lift">
              <Photo src={IMG.leaf} alt="Single healthy leaf" className="h-full w-full" />
            </div>

            {/* floating cards */}
            <div className="glass absolute -left-4 top-10 w-60 rounded-3xl p-4 shadow-lift animate-float sm:-left-10">
              <div className="flex items-center justify-between">
                <span className="eyebrow !text-[0.62rem]">Leaf scan · Tomato</span>
                <span className="rounded-full bg-clay-100 px-2 py-0.5 text-[10px] font-bold text-clay-600">DEMO</span>
              </div>
              <p className="mt-2 font-display text-xl text-forest-950">Early blight</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sand-200">
                <div className="h-full w-[78%] rounded-full bg-forest-700" />
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">78% confidence · moderate</p>
            </div>
            <div className="glass absolute -right-2 bottom-24 w-56 rounded-3xl p-4 shadow-lift animate-float [animation-delay:1.6s] sm:-right-8">
              <div className="flex items-center gap-2 text-forest-800">
                <Icon name="droplet" size={18} />
                <span className="text-sm font-semibold">Humidity 91%</span>
              </div>
              <p className="mt-1.5 text-xs leading-snug text-ink-soft">Late-blight pressure rising for Thursday. Protectant spray advised before rain.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- CROPS STRIP ---------------- */}
      <section className="border-y border-sand-200 bg-paper/60 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-5 md:flex-row md:px-8">
          <p className="shrink-0 text-sm font-medium text-ink-muted">{t("landing.cropsLine")}</p>
          <div className="flex w-full gap-3 overflow-x-auto scrollbar-none md:justify-end">
            {CROPS.map((c) => (
              <span key={c.id} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-sand-200 bg-ivory px-4 py-2 text-sm font-medium text-forest-900">
                <span aria-hidden>{c.emoji}</span>
                {t(`crop.${c.id}`)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section id="how" className="scroll-mt-24 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-3">{t("landing.howEyebrow")}</p>
            <h2 className="font-display text-4xl font-light text-forest-950 md:text-5xl">{t("landing.howTitle")}</h2>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {(
              [
                ["camera", "landing.step1.title", "landing.step1.body", IMG.planting],
                ["sparkle", "landing.step2.title", "landing.step2.body", IMG.basil],
                ["sprout", "landing.step3.title", "landing.step3.body", IMG.farmer],
              ] as Array<[IconName, DictKey, DictKey, string]>
            ).map(([icon, title, body, img], i) => (
              <article key={title} className="group card overflow-hidden p-2 transition-transform duration-300 hover:-translate-y-1">
                <div className="relative aspect-[5/3] overflow-hidden rounded-[1.1rem]">
                  <Photo src={img} alt="" className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-ivory/90 font-display text-lg text-forest-900">
                    {i + 1}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-forest-700">
                    <Icon name={icon} size={18} />
                    <h3 className="font-display text-2xl text-forest-950">{t(title)}</h3>
                  </div>
                  <p className="mt-2 text-ink-soft">{t(body)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FEATURES BENTO ---------------- */}
      <section id="features" className="scroll-mt-24 bg-forest-950 py-24 text-ivory md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow mb-3 !text-olive-300">{t("landing.featuresEyebrow")}</p>
              <h2 className="font-display text-4xl font-light md:text-5xl">{t("landing.featuresTitle")}</h2>
            </div>
            <ButtonLink href="/dashboard" variant="light" iconRight="arrowUpRight">
              {t("nav.openApp")}
            </ButtonLink>
          </div>

          <div className="mt-14 grid auto-rows-[minmax(15rem,auto)] gap-4 md:grid-cols-6">
            <FeatureTile href="/diagnose" icon="scan" title={t("landing.f.diagnosis")} body={t("landing.f.diagnosisBody")} img={IMG.tomatoVine} className="md:col-span-4 md:row-span-2" large />
            <FeatureTile href="/weather" icon="cloud-sun" title={t("landing.f.weather")} body={t("landing.f.weatherBody")} className="md:col-span-2" />
            <FeatureTile href="/assistant" icon="chat" title={t("landing.f.assistant")} body={t("landing.f.assistantBody")} className="md:col-span-2" />
            <FeatureTile href="/library" icon="book" title={t("landing.f.library")} body={t("landing.f.libraryBody")} className="md:col-span-2" />
            <FeatureTile href="/marketplace" icon="bag" title={t("landing.f.market")} body={t("landing.f.marketBody")} img={IMG.seedlings} className="md:col-span-2" />
            <FeatureTile href="/journal" icon="journal" title={t("landing.f.journal")} body={t("landing.f.journalBody")} className="md:col-span-2" />
          </div>
        </div>
      </section>

      {/* ---------------- LANGUAGES ---------------- */}
      <section id="languages" className="scroll-mt-24 py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
          <div className="relative">
            <div className="aspect-[5/4] overflow-hidden rounded-[2.5rem] rounded-tr-[8rem] shadow-lift">
              <Photo src={IMG.paddy} alt="Paddy field with farmer and bullocks" className="h-full w-full" />
            </div>
            <div className="card absolute -bottom-8 right-4 w-[85%] max-w-sm p-5 md:-right-8">
              <div className="space-y-3 text-sm">
                {[
                  ["EN", "Rice blast — spray at booting stage."],
                  ["हि", "धान का झोंका रोग — गभोट अवस्था में छिड़काव करें।"],
                  ["বা", "ধানের ব্লাস্ট — থোড় অবস্থায় স্প্রে করুন।"],
                ].map(([code, line]) => (
                  <div key={code} className="flex items-start gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sage-100 text-xs font-bold text-forest-800">{code}</span>
                    <p className="pt-1 text-ink-soft">{line}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:pl-8">
            <p className="eyebrow mb-3">{t("landing.langEyebrow")}</p>
            <h2 className="font-display text-4xl font-light text-forest-950 md:text-5xl">{t("landing.langTitle")}</h2>
            <p className="mt-5 max-w-lg text-lg text-ink-soft">{t("landing.langBody")}</p>
            <div className="mt-10 rounded-3xl border border-sand-300 bg-paper p-6">
              <div className="flex items-center gap-3 text-forest-800">
                <Icon name="shield" />
                <h3 className="font-display text-xl">{t("landing.honestTitle")}</h3>
              </div>
              <p className="mt-2 text-ink-soft">{t("landing.honestBody")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- CTA BAND ---------------- */}
      <section className="px-5 pb-20 md:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-sage-200">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 md:block">
            <Photo src={IMG.sunsetField} alt="" className="h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-r from-sage-200 via-sage-200/30 to-transparent" />
          </div>
          <div className="relative max-w-xl px-8 py-16 md:px-14 md:py-20">
            <h2 className="font-display text-4xl font-light text-forest-950 md:text-5xl">{t("landing.ctaBandTitle")}</h2>
            <p className="mt-4 text-lg text-forest-800">{t("landing.ctaBandBody")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/login?mode=signup" size="lg" iconRight="arrowRight">
                {t("nav.getStarted")}
              </ButtonLink>
              <ButtonLink href="/diagnose" size="lg" variant="secondary" icon="scan">
                {t("landing.ctaPrimary")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="border-t border-sand-200 py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 md:flex-row md:items-start md:justify-between md:px-8">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm text-ink-muted">{t("brand.tagline")}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-14 gap-y-2 text-sm sm:grid-cols-3">
            {(
              [
                ["/dashboard", "nav.dashboard"],
                ["/diagnose", "nav.diagnose"],
                ["/library", "nav.library"],
                ["/weather", "nav.weather"],
                ["/assistant", "nav.assistant"],
                ["/marketplace", "nav.marketplace"],
              ] as Array<[string, DictKey]>
            ).map(([href, key]) => (
              <Link key={href} href={href} className="text-ink-soft hover:text-forest-900">
                {t(key)}
              </Link>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl items-center gap-2 px-5 text-xs text-ink-muted md:px-8">
          <LogoMark className="h-4 w-4" /> © {new Date().getFullYear()} AgroVision · {t("landing.footer")}
        </div>
      </footer>
    </div>
  );
}

function FeatureTile({
  href,
  icon,
  title,
  body,
  img,
  className,
  large,
}: {
  href: string;
  icon: IconName;
  title: string;
  body: string;
  img?: string;
  className?: string;
  large?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex flex-col justify-end overflow-hidden rounded-[1.75rem] border border-white/10 bg-forest-900 p-7 transition-colors hover:border-white/25 ${className ?? ""}`}
    >
      {img && (
        <>
          <Photo src={img} alt="" className="!absolute inset-0 h-full w-full opacity-70 transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/60 to-transparent" />
        </>
      )}
      <span className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ivory/80 transition-all group-hover:bg-ivory group-hover:text-forest-950">
        <Icon name="arrowUpRight" size={18} />
      </span>
      <div className="relative">
        <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-sage-300/15 text-sage-300">
          <Icon name={icon} />
        </span>
        <h3 className={`font-display ${large ? "text-3xl md:text-4xl" : "text-2xl"}`}>{title}</h3>
        <p className={`mt-2 text-ivory/70 ${large ? "max-w-md text-lg" : "text-sm"}`}>{body}</p>
      </div>
    </Link>
  );
}
