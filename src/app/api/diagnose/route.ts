import { NextResponse } from "next/server";
import { getDiagnosisProvider } from "@/lib/services/diagnosis";
import { CROPS } from "@/lib/data/crops";
import type { CropId, ImageStats } from "@/lib/types";

export async function POST(req: Request) {
  let body: { crop?: CropId; image?: string; stats?: ImageStats };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { crop, image, stats } = body;
  if (!crop || !CROPS.some((c) => c.id === crop)) {
    return NextResponse.json({ error: "Unknown crop" }, { status: 400 });
  }
  if (!image?.startsWith("data:image/") || !stats) {
    return NextResponse.json({ error: "An image and its statistics are required" }, { status: 400 });
  }
  if (image.length > 3_000_000) {
    return NextResponse.json({ error: "Image too large" }, { status: 413 });
  }
  try {
    const result = await getDiagnosisProvider().diagnose({ crop, image, stats });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[diagnose]", err);
    return NextResponse.json({ error: "Diagnosis service unavailable" }, { status: 502 });
  }
}
