"use client";

import { useEffect, useState } from "react";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import BrandMark from "@/components/BrandMark";

const STORAGE_KEY = "recallio_intro_seen";

export default function OpeningIntro() {
  // "enter" -> visible animated curtain
  // "reveal" -> curtain slides upward smoothly revealing loaded app underneath
  // "done" -> unmounted
  const [phase, setPhase] = useState("enter");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") {
        setPhase("done");
        return;
      }
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }

    const revealTimer = setTimeout(() => {
      setPhase("reveal");
    }, 1400);

    const doneTimer = setTimeout(() => {
      setPhase("done");
    }, 2100);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  function dismiss() {
    setPhase("reveal");
    setTimeout(() => setPhase("done"), 650);
  }

  return (
    <div
      onClick={dismiss}
      role="status"
      aria-label={`Opening ${APP_NAME}`}
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#141413] p-6 text-[#F4F2ED] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] sm:p-10 ${
        phase === "reveal" ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      {/* Top Telemetry Bar */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A9890]">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#E04F26]" />
          {APP_NAME} · MEMORY ENGINE
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
          className="rounded border border-white/15 px-2 py-0.5 text-[10px] text-[#D5D1C7] transition hover:border-[#E04F26] hover:text-white"
        >
          SKIP →
        </button>
      </div>

      {/* Center Kinetic Typography & Emblem */}
      <div className="mx-auto flex w-full max-w-4xl flex-col items-start">
        <div
          className="animate-intro-up flex items-center gap-3.5"
          style={{ animationDelay: "40ms" }}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/5">
            <BrandMark size={30} dark />
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E04F26]">
              AI KNOWLEDGE WORKSPACE
            </p>
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#F4F2ED] sm:text-5xl">
              {APP_NAME}
            </h1>
          </div>
        </div>

        <p
          className="animate-intro-up mt-6 max-w-xl text-xl font-medium leading-snug tracking-tight text-[#E0DDD4] sm:text-3xl"
          style={{ animationDelay: "180ms" }}
        >
          {APP_TAGLINE}{" "}
          <span className="text-[#9A9890]">
            Screenshots transformed into structured recall, skill analytics, and
            timely reminders.
          </span>
        </p>

        {/* Progress Scanline */}
        <div
          className="animate-intro-up mt-8 w-full max-w-md"
          style={{ animationDelay: "300ms" }}
        >
          <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-wider text-[#9A9890]">
            <span>VISION AI · PGVECTOR · REMINDERS</span>
            <span className="text-[#E04F26]">READY</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div className="animate-intro-scan h-full w-full origin-left bg-[#E04F26]" />
          </div>
        </div>
      </div>

      {/* Bottom Hint */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A7870]">
        <span>BATCH OCR + SEMANTIC SEARCH</span>
        <span>CLICK ANYWHERE TO ENTER</span>
      </div>
    </div>
  );
}
