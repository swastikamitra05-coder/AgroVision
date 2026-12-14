"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useWeather, type WeatherTarget } from "@/lib/hooks";
import { LOCATIONS, locationById } from "@/lib/data/crops";
import { describeCode, sprayWindow } from "@/lib/services/weather";
import { IMG } from "@/lib/data/images";
import { formatDate } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Button, Card, PageHeader, Photo, RiskPill } from "@/components/ui/primitives";
import { LineChart } from "@/components/charts/LineChart";

export default function WeatherPage() {
  const { t, lang, profile, saveProfile } = useStore();
  const [geo, setGeo] = useState<WeatherTarget | null>(null);
  const [geoError, setGeoError] = useState(false);
  const { data: wx, risks, loading, error } = useWeather(geo);

  const locateMe = () => {
    setGeoError(false);
    if (!navigator.geolocation) return setGeoError(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => setGeo({ lat: pos.coords.latitude, lon: pos.coords.longitude, name: "Current location" }),
      () => setGeoError(true),
      { timeout: 10000 },
    );
  };

  const spray = wx ? sprayWindow(wx) : null;

  return (
    <div>
      <PageHeader
        eyebrow={t("wx.eyebrow")}
        title={t("wx.title")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="loc">
              {t("wx.location")}
            </label>
            <select
              id="loc"
              className="input !h-11 !w-auto !rounded-full !py-0"
              value={geo ? "geo" : profile.locationId}
              onChange={(e) => {
                setGeo(null);
                if (e.target.value !== "geo") saveProfile({ ...profile, locationId: e.target.value });
              }}
            >
              {geo && <option value="geo">Current location</option>}
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}, {l.state}
                </option>
              ))}
            </select>
            <Button type="button" variant="secondary" icon="locate" onClick={locateMe}>
              {t("wx.useMyLocation")}
            </Button>
          </div>
        }
      />
      {geoError && <p className="-mt-4 mb-4 text-sm text-clay-600">Location permission was denied or unavailable — showing {locationById(profile.locationId).name}.</p>}

      {loading || !wx ? (
        <div className="grid animate-pulse gap-4 lg:grid-cols-3">
          <div className="h-72 rounded-3xl bg-sand-100 lg:col-span-2" />
          <div className="h-72 rounded-3xl bg-sand-100" />
        </div>
      ) : error ? (
        <Card className="p-6 text-ink-soft">Weather service unavailable. Please try again later.</Card>
      ) : (
        <div className="space-y-6">
          {/* Current + spray */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="relative overflow-hidden p-0 text-ivory lg:col-span-2">
              <Photo src={wx.current.code >= 51 ? IMG.paddy : IMG.sunsetField} alt="" className="!absolute inset-0 h-full w-full" />
              <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/60 to-forest-950/10" />
              <div className="relative flex flex-col gap-8 p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm text-ivory/85">
                    <Icon name="pin" size={16} /> {wx.location.name}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${wx.source === "live" ? "bg-sage-300/20 text-sage-200" : "bg-clay-400/30 text-clay-100"}`}>
                    {wx.source === "live" ? t("wx.live") : t("wx.fallback")}
                  </span>
                </div>
                <div className="flex items-end gap-5">
                  <Icon name={describeCode(wx.current.code).icon} size={64} strokeWidth={1.1} className="text-sage-200" />
                  <div>
                    <div className="font-display text-7xl font-light leading-none md:text-8xl">{Math.round(wx.current.temp)}°</div>
                    <div className="mt-2 text-ivory/80">
                      {describeCode(wx.current.code).label} · {t("wx.feelsLike")} {Math.round(wx.current.feelsLike)}°
                    </div>
                  </div>
                </div>
                <div className="grid max-w-md grid-cols-3 gap-3">
                  <Glass icon="droplet" label={t("wx.humidity")} value={`${wx.current.humidity}%`} />
                  <Glass icon="wind" label={t("wx.wind")} value={`${Math.round(wx.current.wind)} km/h`} />
                  <Glass icon="rain" label={t("wx.rain")} value={`${wx.current.precip} mm`} />
                </div>
              </div>
            </Card>

            <Card className={`flex flex-col justify-between p-6 ${spray?.ok ? "" : "bg-clay-100/50"}`}>
              <div>
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${spray?.ok ? "bg-sage-100 text-good" : "bg-clay-100 text-serious"}`}>
                  <Icon name={spray?.ok ? "check" : "alert"} size={24} />
                </span>
                <h2 className="mt-4 font-display text-2xl text-forest-950">{t("wx.spray")}</h2>
                <p className="mt-2 text-ink-soft">{spray?.ok ? t("wx.sprayGood") : t("wx.sprayBad")}</p>
              </div>
              <ul className="mt-6 space-y-2 text-sm">
                <li className="flex justify-between rounded-xl bg-paper/70 px-3 py-2">
                  <span className="text-ink-muted">{t("wx.rain")} · 6 h</span>
                  <span className="font-semibold text-forest-950">{Math.max(...wx.hourly.precipProb.slice(0, 6))}%</span>
                </li>
                <li className="flex justify-between rounded-xl bg-paper/70 px-3 py-2">
                  <span className="text-ink-muted">{t("wx.wind")} · 6 h</span>
                  <span className="font-semibold text-forest-950">{Math.round(Math.max(...wx.hourly.wind.slice(0, 6)))} km/h</span>
                </li>
              </ul>
            </Card>
          </div>

          {/* 7-day */}
          <Card className="p-6">
            <h2 className="font-display text-xl text-forest-950">{t("wx.forecast")}</h2>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {wx.daily.map((d, i) => {
                const c = describeCode(d.code);
                return (
                  <div key={d.date} className={`rounded-2xl p-4 text-center ${i === 0 ? "bg-forest-900 text-ivory" : "bg-sand-100"}`}>
                    <div className={`text-xs font-semibold uppercase tracking-wider ${i === 0 ? "text-sage-300" : "text-ink-muted"}`}>
                      {i === 0 ? t("common.today") : formatDate(d.date, lang, { weekday: "short" })}
                    </div>
                    <Icon name={c.icon} size={30} strokeWidth={1.3} className="mx-auto my-3" />
                    <div className="font-semibold">
                      {Math.round(d.tMax)}° <span className={i === 0 ? "text-ivory/60" : "text-ink-muted"}>{Math.round(d.tMin)}°</span>
                    </div>
                    <div className={`mt-1 flex items-center justify-center gap-1 text-xs ${i === 0 ? "text-ivory/70" : "text-ink-muted"}`}>
                      <Icon name="droplet" size={12} /> {d.humidityMean}% · {d.precipProb}%
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            {/* Risks */}
            <Card className="p-6">
              <h2 className="font-display text-xl text-forest-950">{t("wx.risks")}</h2>
              <p className="mt-1 text-xs text-ink-muted">{t("wx.risksBody")}</p>
              <ul className="mt-5 divide-y divide-sand-200">
                {risks.slice(0, 8).map((r) => (
                  <li key={`${r.crop}-${r.disease.slug}`} className="py-4 first:pt-0">
                    <div className="flex items-start gap-3">
                      <Photo src={r.disease.image} alt="" className="h-12 w-12 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link href={`/library/${r.disease.slug}`} className="font-semibold text-forest-950 hover:underline">
                            {r.disease.name[lang]}
                          </Link>
                          <RiskPill level={r.level} />
                        </div>
                        <p className="text-xs text-ink-muted">
                          {t(`crop.${r.crop}`)} · {formatDate(r.peakDate, lang, { weekday: "short", day: "numeric", month: "short" })}
                        </p>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand-200">
                          <div
                            className={`h-full rounded-full ${r.level === "high" ? "bg-critical" : r.level === "moderate" ? "bg-serious" : "bg-sage-400"}`}
                            style={{ width: `${Math.round(r.score * 100)}%` }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-ink-soft">
                          <span className="font-semibold">{t("wx.why")}:</span> {r.reasons.join(" · ")}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
                {risks.length === 0 && <li className="py-4 text-sm text-ink-muted">Add fields in your farm profile to see crop-specific risks.</li>}
              </ul>
            </Card>

            {/* Humidity */}
            <Card className="p-6">
              <h2 className="font-display text-xl text-forest-950">{t("wx.humidityChart")}</h2>
              <p className="mt-1 text-xs text-ink-muted">Sustained hours above the 90% gridline drive most fungal infections.</p>
              <div className="relative mt-4">
                <LineChart
                  ariaLabel={t("wx.humidityChart")}
                  unit="%"
                  height={230}
                  ticks={[40, 60, 80, 90, 100]}
                  min={Math.min(40, ...wx.hourly.humidity)}
                  labelEvery={8}
                  points={wx.hourly.time.map((tm, i) => ({
                    label: new Date(tm).toLocaleTimeString(lang === "en" ? "en-IN" : `${lang}-IN`, { hour: "numeric" }),
                    value: wx.hourly.humidity[i],
                    detail: `${formatDate(tm, lang, { weekday: "short" })} · ${Math.round(wx.hourly.temp[i])}°C`,
                  }))}
                />
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function Glass({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
      <Icon name={icon} size={16} className="text-sage-200" />
      <div className="mt-1.5 font-semibold">{value}</div>
      <div className="text-xs text-ivory/70">{label}</div>
    </div>
  );
}
