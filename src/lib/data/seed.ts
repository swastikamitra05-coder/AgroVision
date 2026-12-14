import type { DiagnosisResult, FarmProfile, JournalEntry, Scan } from "@/lib/types";
import { IMG } from "./images";

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export function seedProfile(): FarmProfile {
  return {
    farmerName: "",
    phone: "+91 98XXX XXX21",
    village: "Memari",
    district: "Purba Bardhaman",
    state: "West Bengal",
    locationId: "bardhaman",
    soilType: "alluvial",
    totalAcres: 6.5,
    fields: [
      { id: "f-north", name: "North plot", crop: "rice", areaAcres: 2.5, sowingDate: daysAgo(68), variety: "Swarna", irrigation: "flood" },
      { id: "f-river", name: "Riverside beds", crop: "tomato", areaAcres: 1.2, sowingDate: daysAgo(52), variety: "Arka Rakshak", irrigation: "drip" },
      { id: "f-east", name: "East field", crop: "potato", areaAcres: 2, sowingDate: daysAgo(31), variety: "Kufri Jyoti", irrigation: "sprinkler" },
    ],
  };
}

function demoResult(
  crop: DiagnosisResult["crop"],
  slug: string,
  confidence: number,
  severity: DiagnosisResult["severity"],
  affected: number,
  alts: Array<[string, number]>,
  createdAt: string,
): DiagnosisResult {
  return {
    mode: "demo",
    modelName: "AgroVision demo heuristic v0",
    crop,
    primary: { slug, confidence },
    alternatives: alts.map(([s, c]) => ({ slug: s, confidence: c })),
    severity,
    affectedArea: affected,
    notes: ["Seeded sample scan for the demo farm."],
    analysedAt: createdAt,
  };
}

export function seedScans(): Scan[] {
  const list: Array<[number, Scan["crop"], string, string, number, DiagnosisResult["severity"], number, Array<[string, number]>]> = [
    [2, "tomato", "f-river", "tomato-early-blight", 0.78, "moderate", 0.22, [["chilli-anthracnose", 0.12], ["late-blight", 0.06]]],
    [6, "rice", "f-north", "healthy", 0.86, "none", 0.02, [["rice-brown-spot", 0.08]]],
    [11, "potato", "f-east", "healthy", 0.81, "none", 0.04, [["late-blight", 0.1]]],
    [19, "rice", "f-north", "rice-brown-spot", 0.64, "low", 0.09, [["rice-blast", 0.21], ["nitrogen-deficiency", 0.1]]],
    [27, "tomato", "f-river", "healthy", 0.9, "none", 0.01, [["tomato-early-blight", 0.06]]],
    [38, "rice", "f-north", "nitrogen-deficiency", 0.58, "low", 0.14, [["rice-bacterial-leaf-blight", 0.24]]],
    [47, "tomato", "f-river", "healthy", 0.88, "none", 0.03, []],
  ];
  const images: Record<string, string> = { tomato: IMG.tomatoVine, rice: IMG.paddy, potato: IMG.potato };
  return list.map(([ago, crop, fieldId, slug, conf, sev, aff, alts], i) => {
    const createdAt = daysAgo(ago);
    return {
      id: `seed_${i}`,
      createdAt,
      crop,
      fieldId,
      image: images[crop],
      result: demoResult(crop, slug, conf, sev, aff, alts, createdAt),
      demoSeed: true,
    };
  });
}

export function seedJournal(): JournalEntry[] {
  return [
    { id: "j1", date: daysAgo(1), kind: "spray", fieldId: "f-river", title: "Trichoderma foliar spray", note: "5 g/L, evening application after removing spotted lower leaves." },
    { id: "j2", date: daysAgo(2), kind: "scan", fieldId: "f-river", title: "Leaf scan: early blight suspected", scanId: "seed_0" },
    { id: "j3", date: daysAgo(4), kind: "irrigation", fieldId: "f-east", title: "Sprinkler irrigation, 2 hours", note: "Soil was dry at 5 cm." },
    { id: "j4", date: daysAgo(9), kind: "fertilizer", fieldId: "f-north", title: "Urea top-dressing (2nd split)", note: "20 kg/acre after leaf colour chart reading of 3." },
    { id: "j5", date: daysAgo(14), kind: "observation", fieldId: "f-north", title: "Good tillering, few weeds on bunds" },
    { id: "j6", date: daysAgo(31), kind: "observation", fieldId: "f-east", title: "Potato planting completed", note: "Seed tubers treated before planting." },
  ];
}
