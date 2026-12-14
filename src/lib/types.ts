export type Lang = "en" | "hi" | "bn";

export type CropId =
  | "tomato"
  | "rice"
  | "wheat"
  | "potato"
  | "maize"
  | "chilli"
  | "cotton"
  | "cucumber";

export type Localized = { en: string; hi: string; bn: string };

export type DiseaseType = "fungal" | "bacterial" | "viral" | "pest" | "nutrient" | "healthy";

export type Severity = "none" | "low" | "moderate" | "high";

export interface Disease {
  slug: string;
  name: Localized;
  crops: CropId[];
  type: DiseaseType;
  pathogen: string;
  image: string;
  summary: string;
  symptoms: string[];
  conditions: string;
  treatment: {
    organic: string[];
    chemical: string[];
    cultural: string[];
  };
  prevention: string[];
  /** Weather envelope used by the rule-based risk model. */
  risk?: {
    tempMin: number;
    tempMax: number;
    humidityMin: number;
    rainFavoured: boolean;
  };
  /** Visual cue that the demo heuristic keys on. */
  cue: "brown" | "yellow" | "spots" | "pale" | "none";
  productTags: string[];
}

/** Lightweight colour statistics computed in the browser from an uploaded leaf photo. */
export interface ImageStats {
  green: number;
  yellow: number;
  brown: number;
  dark: number;
  pale: number;
  width: number;
  height: number;
}

export interface DiagnosisCandidate {
  slug: string;
  confidence: number; // 0..1
}

export interface DiagnosisResult {
  mode: "demo" | "model";
  modelName: string;
  crop: CropId;
  primary: DiagnosisCandidate;
  alternatives: DiagnosisCandidate[];
  severity: Severity;
  affectedArea: number; // 0..1 estimated share of the leaf showing symptoms
  notes: string[];
  analysedAt: string;
}

export interface Scan {
  id: string;
  createdAt: string;
  crop: CropId;
  fieldId?: string;
  image: string; // data URL thumbnail or remote URL for seeded demo scans
  note?: string;
  result: DiagnosisResult;
  demoSeed?: boolean;
}

export type GrowthStage = "sowing" | "vegetative" | "flowering" | "fruiting" | "harvest";

export interface Field {
  id: string;
  name: string;
  crop: CropId;
  areaAcres: number;
  sowingDate: string;
  variety?: string;
  irrigation: "drip" | "sprinkler" | "flood" | "rainfed";
}

export interface FarmProfile {
  farmerName: string;
  phone: string;
  village: string;
  district: string;
  state: string;
  locationId: string; // preset id from LOCATIONS
  soilType: "alluvial" | "black" | "red" | "laterite" | "sandy" | "clay";
  totalAcres: number;
  fields: Field[];
}

export type JournalKind = "observation" | "irrigation" | "fertilizer" | "spray" | "harvest" | "scan";

export interface JournalEntry {
  id: string;
  date: string;
  kind: JournalKind;
  fieldId?: string;
  title: string;
  note?: string;
  scanId?: string;
}

export interface User {
  name: string;
  contact: string;
  guest?: boolean;
}

export interface CartLine {
  productId: string;
  qty: number;
}

export interface Product {
  id: string;
  name: string;
  category: "seeds" | "crop-protection" | "nutrition" | "tools" | "sensors";
  price: number;
  unit: string;
  seller: string;
  rating: number;
  image: string;
  organic?: boolean;
  tags: string[];
  description: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
