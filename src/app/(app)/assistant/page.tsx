"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { diseaseBySlug } from "@/lib/data/diseases";
import { locationById } from "@/lib/data/crops";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { LogoMark } from "@/components/ui/brand";
import { Button, PageHeader } from "@/components/ui/primitives";

const CHAT_KEY = "agrovision:chat";

export default function AssistantPage() {
  return (
    <Suspense>
      <Assistant />
    </Suspense>
  );
}

function Assistant() {
  const { t, lang, profile, scans } = useStore();
  const params = useSearchParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"live" | "demo" | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const prefillDone = useRef(false);

  // Restore the session's conversation.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(CHAT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore persisted chat once
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || busy) return;
      const next: ChatMessage[] = [...messages, { role: "user", content }];
      setMessages(next);
      setInput("");
      setBusy(true);
      const loc = locationById(profile.locationId);
      const latest = scans[0];
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            messages: next,
            context: {
              lang,
              farmerName: profile.farmerName,
              location: `${profile.village}, ${profile.district}, ${loc.state}`,
              soil: profile.soilType,
              crops: profile.fields.map((f) => `${f.crop} (${f.name}, ${f.areaAcres} acres)`),
              latestScan: latest
                ? `${latest.crop}: ${diseaseBySlug(latest.result.primary.slug)?.name.en} (${latest.result.mode}, ${Math.round(latest.result.primary.confidence * 100)}%)`
                : undefined,
            },
          }),
        });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { reply: string; mode: "live" | "demo" };
        setMode(data.mode);
        setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      } catch {
        setMessages((m) => [...m, { role: "assistant", content: "Sorry — I couldn’t reach the assistant service. Please try again." }]);
      } finally {
        setBusy(false);
      }
    },
    [busy, messages, lang, profile, scans],
  );

  // Pre-filled question from other pages (?q=...).
  useEffect(() => {
    const q = params.get("q");
    if (q && !prefillDone.current) {
      prefillDone.current = true;
      send(q);
    }
  }, [params, send]);

  const suggestions = [t("ai.s1"), t("ai.s2"), t("ai.s3"), t("ai.s4")];

  return (
    <div className="flex min-h-[calc(100vh-11rem)] flex-col">
      <PageHeader
        eyebrow={t("ai.eyebrow")}
        title={t("ai.title")}
        actions={
          messages.length > 0 && (
            <Button type="button" variant="secondary" size="sm" icon="refresh" onClick={() => setMessages([])}>
              {t("ai.clear")}
            </Button>
          )
        }
      />

      <div className="card flex flex-1 flex-col overflow-hidden">
        {/* Context bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-sand-200 px-5 py-3 text-xs text-ink-muted">
          <Icon name="sprout" size={14} className="text-forest-700" />
          {t("ai.context")}:
          {profile.fields.map((f) => (
            <span key={f.id} className="rounded-full bg-sand-100 px-2 py-0.5 font-medium text-ink-soft">
              {t(`crop.${f.crop}`)}
            </span>
          ))}
          <span className="rounded-full bg-sand-100 px-2 py-0.5 font-medium text-ink-soft">{t(`soil.${profile.soilType}`)}</span>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6 md:px-8" aria-live="polite">
          <Bubble role="assistant">{t("ai.hello")}</Bubble>
          {messages.map((m, i) => (
            <Bubble key={i} role={m.role}>
              {m.content}
            </Bubble>
          ))}
          {busy && (
            <div className="flex items-center gap-3 text-sm text-ink-muted">
              <LogoMark className="h-8 w-8" />
              <span className="flex gap-1">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-sage-400" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </span>
              {t("ai.thinking")}
            </div>
          )}
          {messages.length === 0 && !busy && (
            <div className="pt-4">
              <p className="eyebrow mb-3">{t("ai.suggestions")}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="group flex items-start justify-between gap-3 rounded-2xl border border-sand-200 bg-white px-4 py-3 text-left text-sm text-forest-900 transition-colors hover:border-sage-400 hover:bg-sage-100"
                  >
                    {s}
                    <Icon name="arrowUpRight" size={16} className="mt-0.5 shrink-0 text-ink-muted group-hover:text-forest-700" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <form
          className="border-t border-sand-200 bg-paper p-3 md:p-4"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-[1.4rem] border border-sand-300 bg-white p-1.5 pl-4 focus-within:border-forest-600">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={t("ai.placeholder")}
              aria-label={t("ai.placeholder")}
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2.5 text-[0.95rem] outline-none placeholder:text-ink-muted"
            />
            <Button type="submit" size="md" className="!h-10 !w-10 !px-0" disabled={!input.trim() || busy} aria-label={t("ai.send")}>
              <Icon name="send" size={18} />
            </Button>
          </div>
          <p className="mt-2 px-2 text-[11px] text-ink-muted">{mode === "live" ? t("ai.liveNote") : t("ai.demoNote")}</p>
        </form>
      </div>
    </div>
  );
}

function Bubble({ role, children }: { role: ChatMessage["role"]; children: string }) {
  const mine = role === "user";
  return (
    <div className={cn("flex gap-3 animate-fade-up", mine && "flex-row-reverse")}>
      {!mine && <LogoMark className="h-8 w-8 shrink-0" />}
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-3 text-[0.95rem] leading-relaxed md:max-w-[75%]",
          mine ? "rounded-tr-md bg-forest-900 text-ivory" : "rounded-tl-md bg-sand-100 text-ink",
        )}
      >
        <RichText text={children} />
      </div>
    </div>
  );
}

/** Minimal, safe formatting: **bold** only. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <strong key={i} className="font-semibold">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
