import type { CropId, GrowthStage } from "@/lib/types";
import { IMG } from "./images";

export interface CropInfo {
  id: CropId;
  emoji: string;
  image: string;
  /** Approximate days from sowing at which each stage begins. */
  stages: Record<GrowthStage, number>;
  season: string;
}

export const CROPS: CropInfo[] = [
  { id: "tomato", emoji: "🍅", image: IMG.tomatoVine, season: "Rabi / Kharif", stages: { sowing: 0, vegetative: 20, flowering: 45, fruiting: 65, harvest: 90 } },
  { id: "rice", emoji: "🌾", image: IMG.paddy, season: "Kharif", stages: { sowing: 0, vegetative: 25, flowering: 75, fruiting: 95, harvest: 120 } },
  { id: "wheat", emoji: "🌾", image: IMG.wheat, season: "Rabi", stages: { sowing: 0, vegetative: 21, flowering: 70, fruiting: 90, harvest: 120 } },
  { id: "potato", emoji: "🥔", image: IMG.potato, season: "Rabi", stages: { sowing: 0, vegetative: 15, flowering: 45, fruiting: 60, harvest: 95 } },
  { id: "maize", emoji: "🌽", image: IMG.maize, season: "Kharif / Rabi", stages: { sowing: 0, vegetative: 15, flowering: 55, fruiting: 70, harvest: 100 } },
  { id: "chilli", emoji: "🌶️", image: IMG.vegetables, season: "Kharif", stages: { sowing: 0, vegetative: 25, flowering: 55, fruiting: 75, harvest: 110 } },
  { id: "cotton", emoji: "☁️", image: IMG.rows2, season: "Kharif", stages: { sowing: 0, vegetative: 20, flowering: 60, fruiting: 90, harvest: 150 } },
  { id: "cucumber", emoji: "🥒", image: IMG.seedTray, season: "Zaid / Kharif", stages: { sowing: 0, vegetative: 12, flowering: 35, fruiting: 45, harvest: 60 } },
];

export const cropById = (id: CropId) => CROPS.find((c) => c.id === id)!;

const STAGE_ORDER: GrowthStage[] = ["sowing", "vegetative", "flowering", "fruiting", "harvest"];

export function stageFor(crop: CropId, daysSinceSowing: number): GrowthStage {
  const s = cropById(crop).stages;
  let current: GrowthStage = "sowing";
  for (const stage of STAGE_ORDER) if (daysSinceSowing >= s[stage]) current = stage;
  return current;
}

export function stageProgress(crop: CropId, daysSinceSowing: number) {
  const total = cropById(crop).stages.harvest;
  return Math.min(1, daysSinceSowing / total);
}

export { STAGE_ORDER };

export interface LocationPreset {
  id: string;
  name: string;
  state: string;
  lat: number;
  lon: number;
}

export const LOCATIONS: LocationPreset[] = [
  { id: "bardhaman", name: "Bardhaman", state: "West Bengal", lat: 23.23, lon: 87.86 },
  { id: "kolkata", name: "Kolkata", state: "West Bengal", lat: 22.57, lon: 88.36 },
  { id: "ludhiana", name: "Ludhiana", state: "Punjab", lat: 30.9, lon: 75.85 },
  { id: "nashik", name: "Nashik", state: "Maharashtra", lat: 20.0, lon: 73.79 },
  { id: "guntur", name: "Guntur", state: "Andhra Pradesh", lat: 16.31, lon: 80.44 },
  { id: "patna", name: "Patna", state: "Bihar", lat: 25.59, lon: 85.14 },
  { id: "varanasi", name: "Varanasi", state: "Uttar Pradesh", lat: 25.32, lon: 82.97 },
  { id: "coimbatore", name: "Coimbatore", state: "Tamil Nadu", lat: 11.02, lon: 76.96 },
];

export const locationById = (id: string) => LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0];
