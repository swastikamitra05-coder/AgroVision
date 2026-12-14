"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { farmHealthScore, useWeather, weeklyHealth } from "@/lib/hooks";
import { cropById, stageFor, stageProgress } from "@/lib/data/crops";
import { describeCode } from "@/lib/services/weather";
import { daysBetween, formatDate } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ButtonLink, Card, EmptyState, Photo, RiskPill } from "@/components/ui/primitives";
import { LineChart } from "@/components/charts/LineChart";
import { ScanRow } from "@/components/scan/ScanCard";
import { IMG } from "@/lib/data/images";

export default function DashboardPage() {
  const { t, lang, profile, scans, journal } = useStore();
  const { data: wx, risks, loading } = useWeather();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t("dash.greeting.morning") : hour < 17 ? t("dash.greeting.afternoon") : t("dash.greeting.evening");
  const name = (profile.farmerName.trim() || "User").split(" ")[0];

  const score = farmHealthScore(scans);
  const monthScans = scans.filter((s) => daysBetween(s.createdAt) <= 30).length;
  const activeAlerts = risks.filter((r) => r.level !== "low");
  const topRisk = risks[0];
  const weeks = weeklyHealth(scans);
  const totalArea = profile.fields.reduce((a, f) => a + f.areaAcres, 0);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end animate-fade-up">
        <div>
          <p className="eyebrow mb-2">{formatDate(new Date().toISOString(), lang, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="font-display text-3xl text-forest-950 md:text-[2.6rem]">
            {greeting}, <em className="italic text-forest-700">{name}</em>
          </h1>
          <p className="mt-2 text-ink-soft">{t("dash.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/journal?new=1" variant="secondary" icon="plus" size="sm">
            {t("dash.logActivity")}
          </ButtonLink>
          <ButtonLink href="/diagnose" icon="scan" size="sm">
            {t("dash.newScan")}
          </ButtonLink>
        </div>
      </section>

      {/* Hero row */}
      <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card className="relative overflow-hidden bg-forest-900 p-0 text-ivory">
          <Photo src={profile.fields[0] ? cropById(profile.fields[0].crop).image : IMG.greenField} alt="" className="!absolute inset-0 h-full w-full opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-900/40" />
          <div className="relative flex h-full flex-col justify-between gap-8 p-6 md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="eyebrow !text-sage-300">{t("dash.healthScore")}</p>
                <p className="mt-1 max-w-xs text-sm text-ivory/70">{t("dash.healthBody")}</p>
              </div>
              <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-ivory/80">30 {t("common.days")}</span>
            </div>
            <div className="flex items-end gap-6">
              <div className="font-display text-7xl font-light leading-none md:text-8xl">
                {score ?? "—"}
                <span className="text-2xl text-ivory/50">/100</span>
              </div>
              {score != null && (
                <div className="mb-2 flex-1">
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-sage-300 transition-all duration-700" style={{ width: `${score}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-ivory/60">
                    {scans.length} scans · {profile.fields.length} {t("dash.fields").toLowerCase()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Stat icon="scan" label={t("dash.scansMonth")} value={String(monthScans)} />
          <Stat icon="alert" label={t("dash.activeAlerts")} value={loading ? "…" : String(activeAlerts.length)} tone={activeAlerts.length ? "clay" : undefined} />
          <Stat icon="sprout" label={t("dash.fields")} value={String(profile.fields.length)} />
          <Stat icon="pin" label={t("dash.area")} value={`${totalArea.toFixed(1)}`} suffix={t("common.acres")} />
        </div>
      </section>

      {/* Weather + risk + trend */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-forest-950">{t("dash.weatherNow")}</h2>
            <Link href="/weather" className="text-sm font-semibold text-forest-700 hover:underline">
              {t("common.viewAll")}
            </Link>
          </div>
          {wx ? (
            <>
              <div className="mt-5 flex items-center gap-4">
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-sage-100 text-forest-800">
                  <Icon name={describeCode(wx.current.code).icon} size={34} strokeWidth={1.3} />
                </span>
                <div>
                  <div className="font-display text-5xl font-light text-forest-950">{Math.round(wx.current.temp)}°</div>
                  <div className="text-sm text-ink-muted">
                    {describeCode(wx.current.code).label} · {wx.location.name.split(",")[0]}
                  </div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
                <Mini icon="droplet" label={t("wx.humidity")} value={`${wx.current.humidity}%`} />
                <Mini icon="wind" label={t("wx.wind")} value={`${Math.round(wx.current.wind)} km/h`} />
                <Mini icon="rain" label={t("wx.rain")} value={`${wx.daily[0]?.precipProb ?? 0}%`} />
              </div>
              {wx.source === "sample" && <p className="mt-3 text-[11px] text-clay-600">{t("wx.fallback")}</p>}
            </>
          ) : (
            <div className="mt-6 h-36 animate-pulse rounded-2xl bg-sand-100" />
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl text-forest-950">{t("dash.topRisk")}</h2>
          {topRisk ? (
            <div className="mt-5">
              <div className="flex items-start gap-3">
                <Photo src={topRisk.disease.image} alt="" className="h-14 w-14 shrink-0 rounded-2xl" />
                <div className="min-w-0">
                  <p className="font-semibold text-forest-950">{topRisk.disease.name[lang]}</p>
                  <p className="text-xs text-ink-muted">
                    {t(`crop.${topRisk.crop}`)} · {formatDate(topRisk.peakDate, lang, { weekday: "short", day: "numeric" })}
                  </p>
                  <div className="mt-2">
                    <RiskPill level={topRisk.level} />
                  </div>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
                {topRisk.reasons.slice(0, 3).map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-olive-500" /> {r}
                  </li>
                ))}
              </ul>
              {risks.length > 1 && (
                <p className="mt-4 text-xs text-ink-muted">
                  +{risks.length - 1} more ·{" "}
                  <Link href="/weather" className="font-semibold text-forest-700 hover:underline">
                    {t("nav.weather")}
                  </Link>
                </p>
              )}
            </div>
          ) : (
            <div className="mt-6 h-36 animate-pulse rounded-2xl bg-sand-100" />
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl text-forest-950">{t("dash.trend")}</h2>
          <p className="text-xs text-ink-muted">{t("dash.trendBody")}</p>
          <div className="mt-4">
            <LineChart
              ariaLabel={t("dash.trend")}
              height={210}
              labelEvery={2}
              points={weeks.map((w) => ({ label: w.label, value: w.value, detail: w.count ? `${w.count} scan${w.count > 1 ? "s" : ""}` : undefined }))}
            />
          </div>
        </Card>
      </section>

      {/* Fields */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl text-forest-950">{t("dash.myFields")}</h2>
          <Link href="/profile" className="text-sm font-semibold text-forest-700 hover:underline">
            {t("common.edit")}
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.fields.map((f) => {
            const days = daysBetween(f.sowingDate);
            const stage = stageFor(f.crop, days);
            const progress = stageProgress(f.crop, days);
            const lastScan = scans.find((s) => s.fieldId === f.id);
            return (
              <Card key={f.id} className="group overflow-hidden p-1.5">
                <div className="relative h-36 overflow-hidden rounded-[1.1rem]">
                  <Photo src={cropById(f.crop).image} alt="" className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 to-transparent" />
                  <div className="absolute bottom-3 left-4 text-ivory">
                    <p className="font-display text-xl">{f.name}</p>
                    <p className="text-xs text-ivory/80">
                      {t(`crop.${f.crop}`)} {f.variety ? `· ${f.variety}` : ""} · {f.areaAcres} {t("common.acres")}
                    </p>
                  </div>
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-muted">
                      {t("dash.stage")}: <span className="font-semibold text-forest-900">{t(`stage.${stage}`)}</span>
                    </span>
                    <span className="text-ink-muted">
                      {t("dash.dayN")} {days}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-sand-200">
                    <div className="h-full rounded-full bg-olive-500" style={{ width: `${progress * 100}%` }} />
                  </div>
                  {lastScan && (
                    <Link href={`/diagnose/${lastScan.id}`} className="flex items-center justify-between rounded-xl bg-sand-100 px-3 py-2 text-xs hover:bg-sand-200">
                      <span className="text-ink-soft">{formatDate(lastScan.createdAt, lang, { day: "numeric", month: "short" })}</span>
                      <span className="font-semibold text-forest-900">{lastScan.result.primary.slug === "healthy" ? "✓ " + t("type.healthy") : t(`severity.${lastScan.result.severity}`)}</span>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Scans + journal */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl text-forest-950">{t("dash.recentScans")}</h2>
            <Link href="/journal?tab=scans" className="text-sm font-semibold text-forest-700 hover:underline">
              {t("common.viewAll")}
            </Link>
          </div>
          {scans.length ? (
            <div className="divide-y divide-sand-200/70">
              {scans.slice(0, 5).map((s) => (
                <ScanRow key={s.id} scan={s} />
              ))}
            </div>
          ) : (
            <EmptyState icon="scan">{t("dash.noScans")}</EmptyState>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="font-display text-xl text-forest-950">{t("dash.quick")}</h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(
                [
                  ["/diagnose", "scan", t("dash.newScan")],
                  ["/assistant", "chat", t("dash.askAssistant")],
                  ["/journal?new=1", "journal", t("dash.logActivity")],
                ] as Array<[string, IconName, string]>
              ).map(([href, icon, label]) => (
                <Link key={href} href={href} className="flex flex-col items-center gap-2 rounded-2xl bg-sand-100 px-2 py-4 text-center text-xs font-semibold text-forest-900 transition-colors hover:bg-sage-200">
                  <Icon name={icon} size={22} />
                  {label}
                </Link>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="font-display text-xl text-forest-950">{t("dash.upcoming")}</h2>
            <ul className="mt-4 space-y-3">
              {journal.slice(0, 4).map((j) => (
                <li key={j.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-olive-500" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-forest-950">{j.title}</p>
                    <p className="text-xs text-ink-muted">
                      {t(`jr.kind.${j.kind}`)} · {formatDate(j.date, lang, { day: "numeric", month: "short" })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon, label, value, suffix, tone }: { icon: IconName; label: string; value: string; suffix?: string; tone?: "clay" }) {
  return (
    <Card className="flex flex-col justify-between p-5">
      <span className={`grid h-10 w-10 place-items-center rounded-2xl ${tone === "clay" ? "bg-clay-100 text-clay-600" : "bg-sage-100 text-forest-800"}`}>
        <Icon name={icon} size={19} />
      </span>
      <div className="mt-5">
        <div className="font-display text-4xl text-forest-950">
          {value}
          {suffix && <span className="ml-1 text-base text-ink-muted">{suffix}</span>}
        </div>
        <div className="mt-1 text-xs font-medium text-ink-muted">{label}</div>
      </div>
    </Card>
  );
}

function Mini({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-sand-100 px-2 py-3">
      <Icon name={icon} size={16} className="mx-auto text-forest-700" />
      <div className="mt-1 font-semibold text-forest-950">{value}</div>
      <div className="text-ink-muted">{label}</div>
    </div>
  );
}
