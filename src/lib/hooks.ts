"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { locationById } from "@/lib/data/crops";
import { assessRisks, type WeatherData } from "@/lib/services/weather";
import type { CropId, Scan, Severity } from "@/lib/types";

export interface WeatherTarget {
  lat: number;
  lon: number;
  name: string;
}

/** Fetches the forecast for a location (preset from the profile unless overridden). */
export function useWeather(override?: WeatherTarget | null) {
  const { profile } = useStore();
  const preset = locationById(profile.locationId);
  const target = override ?? { lat: preset.lat, lon: preset.lon, name: `${preset.name}, ${preset.state}` };
  const key = `${target.lat.toFixed(2)},${target.lon.toFixed(2)},${target.name}`;

  const [state, setState] = useState<{ key: string; data: WeatherData | null; error: boolean }>({ key: "", data: null, error: false });

  useEffect(() => {
    let cancelled = false;
    const [lat, lon] = key.split(",");
    const name = key.split(",").slice(2).join(",");
    fetch(`/api/weather?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: WeatherData) => !cancelled && setState({ key, data, error: false }))
      .catch(() => !cancelled && setState({ key, data: null, error: true }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const loading = state.key !== key;
  const cropsKey = profile.fields.map((f) => f.crop).join(",");
  const risks = useMemo(
    () => (state.data ? assessRisks(state.data, cropsKey.split(",").filter(Boolean) as CropId[]) : []),
    [state.data, cropsKey],
  );

  return { data: loading ? null : state.data, loading, error: !loading && state.error, risks };
}

const PENALTY: Record<Severity, number> = { none: 0, low: 22, moderate: 48, high: 75 };

export function scanHealth(scan: Scan) {
  if (scan.result.primary.slug === "healthy") return 100 - Math.round(scan.result.affectedArea * 100);
  return Math.max(5, 100 - PENALTY[scan.result.severity] - Math.round(scan.result.affectedArea * 20));
}

export function farmHealthScore(scans: Scan[], days = 30) {
  const since = Date.now() - days * 86_400_000;
  const recent = scans.filter((s) => new Date(s.createdAt).getTime() >= since);
  if (!recent.length) return null;
  return Math.round(recent.reduce((acc, s) => acc + scanHealth(s), 0) / recent.length);
}

/** Weekly average health for the last `weeks` weeks; null where no scans exist. */
export function weeklyHealth(scans: Scan[], weeks = 8) {
  const now = Date.now();
  const out: Array<{ label: string; start: Date; value: number | null; count: number }> = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const end = now - w * 7 * 86_400_000;
    const start = end - 7 * 86_400_000;
    const inWeek = scans.filter((s) => {
      const t = new Date(s.createdAt).getTime();
      return t > start && t <= end;
    });
    out.push({
      label: new Date(start).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      start: new Date(start),
      value: inWeek.length ? Math.round(inWeek.reduce((a, s) => a + scanHealth(s), 0) / inWeek.length) : null,
      count: inWeek.length,
    });
  }
  return out;
}
