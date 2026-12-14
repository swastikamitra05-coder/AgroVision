import { NextResponse } from "next/server";
import { getAssistantReply, type AssistantContext } from "@/lib/services/assistant";
import type { ChatMessage } from "@/lib/types";

export async function POST(req: Request) {
  let body: { messages?: ChatMessage[]; context?: AssistantContext };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const messages = (body.messages ?? []).filter(
    (m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim(),
  );
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Last message must come from the user" }, { status: 400 });
  }
  // The API requires the conversation to start with a user turn.
  while (messages.length && messages[0].role !== "user") messages.shift();
  const context: AssistantContext = { lang: "en", ...body.context };
  const result = await getAssistantReply(
    messages.map((m) => ({ role: m.role, content: m.content.slice(0, 4000) })),
    context,
  );
  return NextResponse.json(result);
}
