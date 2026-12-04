"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  Send,
  ArrowUpRight,
  Database,
  CalendarClock,
  Image as ImageIcon,
  RotateCcw,
} from "lucide-react";

const STARTER_PROMPTS = [
  "Which saved jobs or internships have deadlines coming up soon?",
  "What technical skills appear most often across my saved opportunities?",
  "Compare the roles and companies I have saved so far.",
  "Summarize the courses or events I bookmarked recently.",
];

export default function AskAiStudio({ totalMemories = 0 }) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const didRunInitialRef = useRef(false);
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [sources, setSources] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialQuery && !didRunInitialRef.current) {
      didRunInitialRef.current = true;
      askQuestion(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function askQuestion(rawText) {
    const question = (rawText ?? input).trim();
    if (!question || loading) return;

    setError("");
    setInput("");

    const nextMessages = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: messages.slice(-6),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Could not get an answer right now.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
      setSources(data.sources || []);
    } catch {
      setError("Network error while contacting Recallio AI.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setMessages([]);
    setSources([]);
    setError("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Conversational RAG Thread */}
      <section className="flex min-h-[640px] flex-col overflow-hidden rounded-xl border border-[#DDD9D0] bg-white lg:col-span-8">
        {/* Studio Header */}
        <div className="flex items-center justify-between border-b border-[#E0DDD4] bg-[#181816] px-5 py-3.5 text-[#F4F2ED]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#E04F26] text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div>
              <h1 className="text-sm font-semibold">Recallio RAG Console</h1>
              <p className="font-mono text-[10px] text-[#9A9890]">
                GROUNDED OVER {totalMemories} SAVED MEMORIES · PGVECTOR + GEMINI
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded border border-white/15 px-2.5 py-1 font-mono text-[11px] text-[#D5D1C7] transition hover:border-white/40 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              NEW THREAD
            </button>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-center py-6">
              <div className="max-w-lg">
                <span className="inline-block rounded border border-[#E0DDD4] bg-[#F4F2ED] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E04F26]">
                  Semantic Synthesis
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#141413]">
                  Interrogate your screenshot archive.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#63625C]">
                  Ask questions in plain English. Recallio retrieves the most
                  relevant memories using 3072-dim vector similarity and
                  synthesizes answers with clickable screenshot citations.
                </p>
              </div>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => askQuestion(prompt)}
                    className="group flex items-start justify-between gap-3 rounded-lg border border-[#DDD9D0] bg-[#F4F2ED]/60 p-3.5 text-left text-xs font-medium text-[#141413] transition hover:border-[#E04F26] hover:bg-white"
                  >
                    <span className="leading-relaxed">{prompt}</span>
                    <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9890] group-hover:text-[#E04F26]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#141413] text-[#F4F2ED]"
                      : "border border-[#E0DDD4] bg-[#F4F2ED]/60 text-[#141413]"
                  }`}
                >
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider opacity-60">
                    {msg.role === "user" ? "YOU" : "RECALLIO AI"}
                  </p>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E0DDD4] bg-[#F4F2ED]/60 px-4 py-3 text-xs text-[#63625C]">
                <span className="h-2 w-2 animate-ping rounded-full bg-[#E04F26]" />
                <span className="font-mono">
                  EMBEDDING QUERY &amp; SYNTHESIZING CITATIONS…
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-[#C8372D]/30 bg-[#C8372D]/10 px-4 py-3 text-xs text-[#C8372D]">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion();
          }}
          className="border-t border-[#E0DDD4] bg-[#F4F2ED]/50 p-3.5"
        >
          <div className="flex items-center gap-2 rounded-lg border border-[#DDD9D0] bg-white px-3 py-2 focus-within:border-[#E04F26]">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about deadlines, skills, salaries, companies, or saved courses…"
              className="flex-1 bg-transparent text-sm text-[#141413] placeholder:text-[#9A9890] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#E04F26] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#c9421c] disabled:opacity-40"
            >
              <span>Ask</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </section>

      {/* Right: Retrieved Grounding Sources */}
      <aside className="flex flex-col rounded-xl border border-[#DDD9D0] bg-white lg:col-span-4">
        <div className="flex items-center justify-between border-b border-[#E0DDD4] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#E04F26]" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
              Retrieved Citations
            </h2>
          </div>
          <span className="rounded bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#63625C]">
            {sources.length}
          </span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {sources.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#DDD9D0] bg-[#F4F2ED]/40 p-6 text-center">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#63625C]">
                No Active Citations
              </p>
              <p className="mt-1.5 text-xs text-[#63625C]">
                Run a prompt on the left to inspect the exact screenshots
                retrieved by vector search.
              </p>
            </div>
          ) : (
            sources.map((src) => (
              <Link
                key={src.id}
                href={`/dashboard/memories/${src.id}`}
                className="group block overflow-hidden rounded-lg border border-[#DDD9D0] bg-[#F4F2ED]/40 transition hover:border-[#E04F26] hover:bg-white"
              >
                <div className="flex gap-3 p-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-[#E0DDD4] bg-[#ECE9E1]">
                    {src.imageUrl ? (
                      <img
                        src={src.imageUrl}
                        alt={src.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ImageIcon className="h-4 w-4 text-[#9A9890]" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#141413] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F4F2ED]">
                        MEMORY {src.refIndex}
                      </span>
                      {typeof src.distance === "number" && (
                        <span className="font-mono text-[10px] text-[#0F766E]">
                          {Math.max(0, Math.round((1 - src.distance) * 100))}% MATCH
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 truncate text-xs font-semibold text-[#141413] group-hover:text-[#E04F26]">
                      {src.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#63625C]">
                      <span className="uppercase">{src.category}</span>
                      {src.company && <span>· {src.company}</span>}
                      {src.deadline && (
                        <span className="inline-flex items-center gap-0.5 text-[#B45309]">
                          <CalendarClock className="h-2.5 w-2.5" />
                          {new Date(src.deadline).toISOString().slice(0, 10)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
