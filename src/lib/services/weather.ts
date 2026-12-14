import type { CropId, Disease } from "@/lib/types";
import { DISEASES } from "@/lib/data/diseases";

export interface DailyWeather {
  date: string;
  tMax: number;
  tMin: number;
  precip: number;
  precipProb: number;
  code: number;
  humidityMean: number;
  wetHours: number; // hours with RH >= 90%
}

export interface WeatherData {
  source: "live" | "sample";
  location: { name: string; lat: number; lon: number };
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    wind: number;
    precip: number;
    code: number;
    isDay: boolean;
  };
  hourly: { time: string[]; temp: number[]; humidity: number[]; precipProb: number[]; wind: number[] };
  daily: DailyWeather[];
}

type OpenMeteo = {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    precipitation: number;
    weather_code: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    precipitation_probability: number[];
    wind_speed_10m: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
  };
};

function summariseDays(
  dailyTimes: string[],
  hourlyTimes: string[],
  humidity: number[],
): Array<{ humidityMean: number; wetHours: number }> {
  return dailyTimes.map((day) => {
    const idx = hourlyTimes.map((t, i) => (t.startsWith(day) ? i : -1)).filter((i) => i >= 0);
    const vals = idx.map((i) => humidity[i]).filter((v) => typeof v === "number");
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return { humidityMean: Math.round(mean), wetHours: vals.filter((v) => v >= 90).length };
  });
}

/** Server-side: fetch a 7-day forecast from Open-Meteo (free, no API key). */
export async function fetchForecast(lat: number, lon: number, name: string): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weather_code,is_day",
    hourly: "temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const j = (await res.json()) as OpenMeteo;
  const extra = summariseDays(j.daily.time, j.hourly.time, j.hourly.relative_humidity_2m);

  // Start the hourly window at the current hour.
  const nowIdx = Math.max(0, j.hourly.time.findIndex((t) => new Date(t).getTime() >= Date.now() - 3_600_000));
  const slice = <T,>(a: T[]) => a.slice(nowIdx, nowIdx + 48);

  return {
    source: "live",
    location: { name, lat, lon },
    current: {
      temp: j.current.temperature_2m,
      feelsLike: j.current.apparent_temperature,
      humidity: j.current.relative_humidity_2m,
      wind: j.current.wind_speed_10m,
      precip: j.current.precipitation,
      code: j.current.weather_code,
      isDay: j.current.is_day === 1,
    },
    hourly: {
      time: slice(j.hourly.time),
      temp: slice(j.hourly.temperature_2m),
      humidity: slice(j.hourly.relative_humidity_2m),
      precipProb: slice(j.hourly.precipitation_probability),
      wind: slice(j.hourly.wind_speed_10m),
    },
    daily: j.daily.time.map((date, i) => ({
      date,
      tMax: j.daily.temperature_2m_max[i],
      tMin: j.daily.temperature_2m_min[i],
      precip: j.daily.precipitation_sum[i],
      precipProb: j.daily.precipitation_probability_max[i] ?? 0,
      code: j.daily.weather_code[i],
      ...extra[i],
    })),
  };
}

/** Deterministic sample forecast used when the live API is unreachable. */
export function sampleForecast(lat: number, lon: number, name: string): WeatherData {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  const time: string[] = [], temp: number[] = [], humidity: number[] = [], precipProb: number[] = [], wind: number[] = [];
  for (let i = 0; i < 48; i++) {
    const d = new Date(start.getTime() + i * 3_600_000);
    const hr = d.getHours();
    const diurnal = Math.sin(((hr - 9) / 24) * Math.PI * 2);
    time.push(d.toISOString().slice(0, 16));
    temp.push(Math.round((24 + diurnal * 5) * 10) / 10);
    humidity.push(Math.round(78 - diurnal * 15 + (i > 24 ? 6 : 0)));
    precipProb.push(i > 28 && i < 38 ? 55 : 10);
    wind.push(Math.round(8 + Math.abs(diurnal) * 6));
  }
  const codes = [2, 3, 61, 80, 3, 1, 2];
  const daily: DailyWeather[] = codes.map((code, i) => {
    const d = new Date(start.getTime() + i * 86_400_000);
    return {
      date: d.toISOString().slice(0, 10),
      tMax: 29 - (i % 3),
      tMin: 19 + (i % 2),
      precip: code >= 61 ? 6 + i : 0,
      precipProb: code >= 61 ? 70 : 15,
      code,
      humidityMean: code >= 61 ? 88 : 74,
      wetHours: code >= 61 ? 11 : 3,
    };
  });
  return {
    source: "sample",
    location: { name, lat, lon },
    current: { temp: temp[0], feelsLike: temp[0] + 2, humidity: humidity[0], wind: wind[0], precip: 0, code: 2, isDay: true },
    hourly: { time, temp, humidity, precipProb, wind },
    daily,
  };
}

/* ------------------------------------------------------------------ */
/* Rule-based disease risk model (pure, usable on client or server)   */
/* ------------------------------------------------------------------ */

export type RiskLevel = "low" | "moderate" | "high";

export interface DiseaseRisk {
  disease: Disease;
  crop: CropId;
  score: number; // 0..1
  level: RiskLevel;
  peakDate: string;
  reasons: string[];
}

function dayScore(d: DailyWeather, r: NonNullable<Disease["risk"]>) {
  const mean = (d.tMax + d.tMin) / 2;
  const tempFit = mean >= r.tempMin && mean <= r.tempMax ? 1 : Math.abs(mean - (mean < r.tempMin ? r.tempMin : r.tempMax)) <= 3 ? 0.5 : 0.1;
  const humFit = d.humidityMean >= r.humidityMin ? 1 : d.humidityMean >= r.humidityMin - 10 ? 0.55 : 0.2;
  const wetBoost = Math.min(1, d.wetHours / 10);
  const wet = d.precip > 1 || d.precipProb >= 60;
  const rainFit = r.rainFavoured ? (wet ? 1 : 0.6) : wet ? 0.5 : 1;
  const base = tempFit * (0.55 * humFit + 0.25 * wetBoost + 0.2) * rainFit;
  return Math.min(1, base);
}

export function assessRisks(weather: WeatherData, crops: CropId[]): DiseaseRisk[] {
  const uniqueCrops = [...new Set(crops)];
  const out: DiseaseRisk[] = [];
  for (const crop of uniqueCrops) {
    for (const disease of DISEASES) {
      if (!disease.risk || !disease.crops.includes(crop)) continue;
      const scores = weather.daily.map((d) => dayScore(d, disease.risk!));
      // Use the strongest 2-day run: diseases need sustained favourable weather.
      let best = 0, bestIdx = 0;
      for (let i = 0; i < scores.length; i++) {
        const run = (scores[i] + (scores[i + 1] ?? scores[i])) / 2;
        if (run > best) {
          best = run;
          bestIdx = i;
        }
      }
      const peak = weather.daily[bestIdx];
      const r = disease.risk;
      const reasons: string[] = [];
      const mean = Math.round((peak.tMax + peak.tMin) / 2);
      reasons.push(`Mean ${mean} °C (favourable ${r.tempMin}–${r.tempMax} °C)`);
      reasons.push(`Humidity ${peak.humidityMean}% · ${peak.wetHours} h above 90%`);
      if (r.rainFavoured && (peak.precip > 1 || peak.precipProb >= 60)) reasons.push(`Rain expected (${peak.precipProb}% chance)`);
      if (!r.rainFavoured && peak.precip <= 1) reasons.push("Dry conditions favour the vector/pathogen");
      out.push({
        disease,
        crop,
        score: best,
        level: best >= 0.66 ? "high" : best >= 0.42 ? "moderate" : "low",
        peakDate: peak.date,
        reasons,
      });
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

export function sprayWindow(weather: WeatherData) {
  const next6 = weather.hourly.precipProb.slice(0, 6);
  const wind6 = weather.hourly.wind.slice(0, 6);
  const rainy = next6.some((p) => p >= 40);
  const windy = wind6.some((w) => w >= 15);
  return { ok: !rainy && !windy, rainy, windy };
}

/** WMO weather code → short label + glyph key. */
export function describeCode(code: number): { label: string; icon: "sun" | "cloud-sun" | "cloud" | "rain" | "storm" | "fog" } {
  if (code === 0) return { label: "Clear", icon: "sun" };
  if (code <= 2) return { label: "Partly cloudy", icon: "cloud-sun" };
  if (code === 3) return { label: "Overcast", icon: "cloud" };
  if (code <= 48) return { label: "Fog", icon: "fog" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: "Rain", icon: "rain" };
  if (code >= 95) return { label: "Thunderstorm", icon: "storm" };
  return { label: "Showers", icon: "rain" };
}
