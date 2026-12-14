import { NextResponse } from "next/server";
import { fetchForecast, sampleForecast } from "@/lib/services/weather";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  const name = (searchParams.get("name") ?? "Your farm").slice(0, 60);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "lat and lon are required" }, { status: 400 });
  }
  try {
    return NextResponse.json(await fetchForecast(lat, lon, name));
  } catch (err) {
    console.warn("[weather] live forecast unavailable, serving sample:", (err as Error).message);
    return NextResponse.json(sampleForecast(lat, lon, name));
  }
}
