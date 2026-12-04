"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";

const QUICK_PROMPTS = [
  "Upcoming deadlines?",
  "Top skills in my jobs",
  "Summarize recent saves",
];

export default function QuickAskCard({ totalProcessed = 0 }) {
  const router = useRouter();
  const [question, setQuestion] = useState("");

  function submit(q) {
    const trimmed = (q ?? question).trim();
    if (!trimmed) {
      router.push("/dashboard/ask");
      return;
    }
    router.push(`/dashboard/ask?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="flex flex-col justify-between rounded-xl border border-[#2C2C29] bg-[#181816] p-5 text-[#F4F2ED] shadow-sm">
      <div>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded bg-[#E04F26]/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E04F26]">
            <Sparkles className="h-3 w-3" />
            Recallio AI
          </span>
          <span className="font-mono text-[10px] text-[#9A9890]">
            {totalProcessed} INDEXED
          </span>
        </div>

        <h2 className="mt-3 text-lg font-semibold tracking-tight">
          Ask across everything you&apos;ve saved
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#9A9890]">
          Query deadlines, compare job skills, or synthesize notes from any
          captured screenshot.
        </p>
      </div>

      <div className="mt-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 focus-within:border-[#E04F26]"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Which internships close this week?"
            className="w-full bg-transparent text-xs text-[#F4F2ED] placeholder:text-[#7A7870] focus:outline-none"
          />
          <button
            type="submit"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#E04F26] text-white transition hover:bg-[#c9421c]"
            aria-label="Ask Recallio AI"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => submit(chip)}
              className="rounded border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] text-[#D5D1C7] transition hover:border-[#E04F26] hover:text-white"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
