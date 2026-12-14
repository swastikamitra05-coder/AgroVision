import type { CropId, DiagnosisCandidate, DiagnosisResult, Disease, ImageStats, Severity } from "@/lib/types";
import { diseasesForCrop } from "@/lib/data/diseases";
import { clamp, hashString } from "@/lib/utils";

/**
 * Diagnosis provider abstraction.
 *
 * - `DemoDiagnosisProvider` produces a clearly-labelled simulated result from
 *   simple colour statistics. It is NOT a disease classifier.
 * - `HttpDiagnosisProvider` forwards the image to a real model service, e.g. a
 *   FastAPI/TorchServe endpoint hosting a PlantVillage-style CNN. Configure with
 *   DIAGNOSIS_API_URL (and optionally DIAGNOSIS_API_KEY).
 */
export interface DiagnosisRequest {
  crop: CropId;
  image: string; // data URL (JPEG, downscaled in the browser)
  stats: ImageStats;
}

export interface DiagnosisProvider {
  readonly name: string;
  diagnose(req: DiagnosisRequest): Promise<DiagnosisResult>;
}

function severityFromArea(area: number): Severity {
  if (area < 0.04) return "none";
  if (area < 0.15) return "low";
  if (area < 0.35) return "moderate";
  return "high";
}

export class DemoDiagnosisProvider implements DiagnosisProvider {
  readonly name = "AgroVision demo heuristic v0";

  async diagnose({ crop, stats }: DiagnosisRequest): Promise<DiagnosisResult> {
    const symptomatic = stats.yellow + stats.brown + stats.dark * 0.6 + stats.pale * 0.5;
    const plantShare = Math.max(0.05, stats.green + stats.yellow + stats.brown + stats.pale);
    const affectedArea = clamp(symptomatic / plantShare, 0, 0.9);
    const candidates = diseasesForCrop(crop);
    const notes = [
      `Green tissue ${(stats.green * 100).toFixed(0)}% · yellowing ${(stats.yellow * 100).toFixed(0)}% · browning ${(stats.brown * 100).toFixed(0)}% of pixels.`,
      "Colour statistics only — no pathogen-level features were analysed.",
    ];

    // Little visible discolouration: call it healthy.
    if (affectedArea < 0.06 || candidates.length === 0) {
      return {
        mode: "demo",
        modelName: this.name,
        crop,
        primary: { slug: "healthy", confidence: clamp(0.92 - affectedArea * 3, 0.55, 0.92) },
        alternatives: candidates.slice(0, 2).map((d, i) => ({ slug: d.slug, confidence: 0.06 - i * 0.02 })),
        severity: "none",
        affectedArea,
        notes,
        analysedAt: new Date().toISOString(),
      };
    }

    // Score each candidate by how well its visual cue matches the colour profile.
    const cueScore = (d: Disease) => {
      switch (d.cue) {
        case "brown":
          return stats.brown * 2 + stats.dark;
        case "spots":
          return stats.dark * 2 + stats.brown;
        case "yellow":
          return stats.yellow * 2;
        case "pale":
          return stats.pale * 2 + stats.yellow * 0.5;
        default:
          return 0;
      }
    };
    const seed = hashString(`${crop}:${stats.green.toFixed(3)}:${stats.brown.toFixed(3)}:${stats.width}`);
    const scored = candidates
      .map((d, i) => ({ d, s: cueScore(d) + 0.001 + ((seed >> i) & 7) * 0.004 }))
      .sort((a, b) => b.s - a.s);
    const total = scored.reduce((acc, x) => acc + x.s, 0);
    const ranked: DiagnosisCandidate[] = scored.map(({ d, s }) => ({ slug: d.slug, confidence: s / total }));

    // Temper confidences: a heuristic should never look certain.
    const top = { ...ranked[0], confidence: clamp(0.45 + ranked[0].confidence * 0.4, 0.45, 0.82) };
    const rest = ranked.slice(1, 3).map((c) => ({ ...c, confidence: clamp(c.confidence * (1 - top.confidence), 0.03, 0.3) }));

    return {
      mode: "demo",
      modelName: this.name,
      crop,
      primary: top,
      alternatives: rest,
      severity: severityFromArea(affectedArea),
      affectedArea,
      notes,
      analysedAt: new Date().toISOString(),
    };
  }
}

export class HttpDiagnosisProvider implements DiagnosisProvider {
  constructor(
    private url: string,
    private apiKey?: string,
    readonly name = "Connected disease model",
  ) {}

  async diagnose(req: DiagnosisRequest): Promise<DiagnosisResult> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: JSON.stringify({ crop: req.crop, image: req.image }),
    });
    if (!res.ok) throw new Error(`Model service responded ${res.status}`);
    // Expected contract: { model, predictions: [{ slug, confidence }], affectedArea?, severity? }
    const data = (await res.json()) as {
      model?: string;
      predictions: DiagnosisCandidate[];
      affectedArea?: number;
      severity?: Severity;
    };
    const [primary, ...alternatives] = [...data.predictions].sort((a, b) => b.confidence - a.confidence);
    if (!primary) throw new Error("Model returned no predictions");
    const affectedArea = data.affectedArea ?? 0;
    return {
      mode: "model",
      modelName: data.model ?? this.name,
      crop: req.crop,
      primary,
      alternatives: alternatives.slice(0, 3),
      severity: data.severity ?? (primary.slug === "healthy" ? "none" : severityFromArea(affectedArea)),
      affectedArea,
      notes: [],
      analysedAt: new Date().toISOString(),
    };
  }
}

export function getDiagnosisProvider(): DiagnosisProvider {
  const url = process.env.DIAGNOSIS_API_URL;
  return url ? new HttpDiagnosisProvider(url, process.env.DIAGNOSIS_API_KEY) : new DemoDiagnosisProvider();
}
