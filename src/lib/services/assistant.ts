import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage, Lang } from "@/lib/types";
import { DISEASES } from "@/lib/data/diseases";

export interface AssistantContext {
  lang: Lang;
  farmerName?: string;
  location?: string;
  soil?: string;
  crops?: string[];
  latestScan?: string;
}

export interface AssistantReply {
  reply: string;
  mode: "live" | "demo";
}

const LANG_NAME: Record<Lang, string> = { en: "English", hi: "Hindi", bn: "Bengali" };

function systemPrompt(ctx: AssistantContext) {
  return [
    "You are Krishi, the agronomy assistant inside AgroVision, a crop-health app for Indian smallholder farmers.",
    `Reply in ${LANG_NAME[ctx.lang]} using simple, practical language a farmer can act on. Keep answers under about 180 words unless asked for detail; use short bullet lists for steps.`,
    "Prefer integrated pest management: cultural and organic measures first, then chemical options by active ingredient only, always reminding the user to follow the label and local KVK / agriculture-department advice.",
    "If you are unsure, or the question needs a field visit or lab test, say so plainly. Never invent product brand names, dosages you are unsure of, or government scheme details.",
    "Farm context (may be partial):",
    `- Farmer: ${ctx.farmerName?.trim() || "User"}`,
    `- Location: ${ctx.location ?? "unknown"}`,
    `- Soil: ${ctx.soil ?? "unknown"}`,
    `- Crops: ${ctx.crops?.join(", ") || "unknown"}`,
    `- Latest scan: ${ctx.latestScan ?? "none"} (scans may come from a demo heuristic and are not confirmed diagnoses)`,
  ].join("\n");
}

/* ---------------- Live provider (Claude) ---------------- */

export function liveAssistantAvailable() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ASSISTANT_PROVIDER === "claude");
}

async function claudeReply(messages: ChatMessage[], ctx: AssistantContext): Promise<string> {
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 4096,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: systemPrompt(ctx),
    messages: messages.slice(-12).map((m) => ({ role: m.role, content: m.content })),
  });
  if (response.stop_reason === "refusal") {
    return "I can’t help with that request. Please ask about crop health, pests, nutrients, irrigation or weather.";
  }
  const text = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
  return text || "Sorry, I couldn’t form an answer. Please try rephrasing.";
}

/* ---------------- Demo provider (knowledge-base retrieval) ---------------- */

const TOPICS: Array<{ keys: string[]; answer: string }> = [
  {
    keys: ["irrigat", "water", "सिंचाई", "পানি", "সেচ", "crown root"],
    answer:
      "Irrigation basics:\n• Water early morning or evening to reduce evaporation and leaf wetness.\n• Wheat: the crown-root initiation stage (about 20–25 days after sowing) is the most critical irrigation — never skip it. Further irrigations at tillering, jointing, flowering and grain filling as soil moisture requires.\n• Rice: keep 2–5 cm standing water after transplanting; alternate wetting and drying from tillering saves water without yield loss.\n• Vegetables: drip irrigation keeps foliage dry and lowers blight risk.\nCheck soil by hand at 5–10 cm: if it crumbles dry, it’s time to irrigate.",
  },
  {
    keys: ["fertil", "npk", "urea", "nutrient", "खाद", "উর্বর", "সার", "dap", "potash"],
    answer:
      "Fertiliser planning:\n• Start with a soil test (Soil Health Card) — it is the most reliable guide.\n• Apply phosphorus and potassium as basal at sowing/planting; split nitrogen into 2–3 doses.\n• Potato (alluvial soil) commonly follows roughly 150:80:100 kg NPK per hectare, with half N at planting and half at earthing-up — adjust to your soil test and local recommendation.\n• Add 8–10 t/ha well-rotted FYM or compost to build soil health.\n• Pale older leaves usually mean nitrogen shortage; yellowing between veins on young leaves suggests micronutrient (iron/zinc) deficiency.",
  },
  {
    keys: ["weather", "rain", "humid", "मौसम", "বৃষ্টি", "আবহাওয়া", "spray"],
    answer:
      "Weather and disease:\n• Most fungal diseases (blights, blast, mildews) need long leaf wetness — 10+ hours of humidity above 90% is a warning sign.\n• Spray protectant fungicides before a forecast wet spell, not after a week of rain.\n• Avoid spraying when rain is expected within 6 hours or wind is above ~15 km/h.\nOpen the Weather intelligence page for a disease-risk outlook tailored to your crops.",
  },
  {
    keys: ["whitefly", "aphid", "pest", "insect", "कीट", "পোকা", "caterpillar", "armyworm"],
    answer:
      "Integrated pest management:\n• Scout twice a week; check leaf undersides.\n• Yellow sticky traps for whitefly/aphids; pheromone traps for moths like fall armyworm.\n• Neem oil (1500 ppm) or neem seed kernel extract 5% as a first line.\n• Conserve natural enemies — avoid broad-spectrum insecticides early in the season.\n• If pests cross economic threshold, use a recommended insecticide by active ingredient, rotating groups, and follow the label.",
  },
];

function findDisease(text: string) {
  const q = text.toLowerCase();
  let best: { d: (typeof DISEASES)[number]; score: number } | null = null;
  for (const d of DISEASES) {
    if (d.slug === "healthy") continue;
    let score = 0;
    for (const n of Object.values(d.name)) if (q.includes(n.toLowerCase())) score += 5;
    if (q.includes(d.slug.replace(/-/g, " "))) score += 4;
    for (const word of [...d.symptoms.join(" ").toLowerCase().split(/\W+/), ...d.crops]) {
      if (word.length > 4 && q.includes(word)) score += word === "diamond" || word === "powdery" ? 3 : 0.5;
    }
    if (q.includes("blight") && d.slug.includes("blight")) score += 1;
    if (!best || score > best.score) best = { d, score };
  }
  return best && best.score >= 3 ? best.d : null;
}

function demoReply(messages: ChatMessage[], ctx: AssistantContext): string {
  const last = messages.filter((m) => m.role === "user").at(-1)?.content ?? "";
  const disease = findDisease(last);
  const prefix =
    ctx.lang === "hi"
      ? "(डेमो मोड: उत्तर अंग्रेज़ी ज्ञान पुस्तकालय से)\n\n"
      : ctx.lang === "bn"
        ? "(ডেমো মোড: উত্তর ইংরেজি জ্ঞানভাণ্ডার থেকে)\n\n"
        : "";

  if (disease) {
    const organic = /organic|जैविक|জৈব|natural/i.test(last);
    const lines = [
      `**${disease.name.en}** (${disease.pathogen})`,
      disease.summary,
      "",
      "**Look for:**",
      ...disease.symptoms.map((s) => `• ${s}`),
      "",
      organic ? "**Organic control:**" : "**What to do:**",
      ...(organic ? disease.treatment.organic : [...disease.treatment.cultural, ...disease.treatment.organic.slice(0, 1), ...disease.treatment.chemical.slice(0, 1)]).map((s) => `• ${s}`),
      "",
      "**Prevention:** " + disease.prevention.join("; ") + ".",
      "",
      "Confirm with your local KVK before spraying chemicals, and always follow the label.",
    ];
    return prefix + lines.join("\n");
  }
  const topic = TOPICS.find((tp) => tp.keys.some((k) => last.toLowerCase().includes(k)));
  if (topic) return prefix + topic.answer;

  const crops = ctx.crops?.length ? ctx.crops.join(", ") : "your crops";
  return (
    prefix +
    `I’m running in offline demo mode, so I can answer questions that match the built-in library — diseases such as early blight, late blight, rice blast, leaf rust or powdery mildew, and topics like irrigation, fertiliser, pests and weather.\n\nTry asking, for example, “How do I manage late blight on potato?” — or describe what you see on ${crops} (spots, yellowing, curling, powder).`
  );
}

export async function getAssistantReply(messages: ChatMessage[], ctx: AssistantContext): Promise<AssistantReply> {
  if (liveAssistantAvailable()) {
    try {
      return { reply: await claudeReply(messages, ctx), mode: "live" };
    } catch (err) {
      if (err instanceof Anthropic.AuthenticationError) console.error("[assistant] invalid Anthropic credentials");
      else if (err instanceof Anthropic.RateLimitError) console.error("[assistant] rate limited");
      else if (err instanceof Anthropic.APIError) console.error(`[assistant] API error ${err.status}: ${err.message}`);
      else console.error("[assistant] unexpected error", err);
      // fall through to the offline responder
    }
  }
  return { reply: demoReply(messages, ctx), mode: "demo" };
}
