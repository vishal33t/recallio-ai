"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import BrandMark from "@/components/BrandMark";

export default function MemoryVaultSplash() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    router.prefetch("/login");

    const start = Date.now();
    const duration = 1200;

    let rafId;
    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const timer = setTimeout(() => {
      enterApp();
    }, 1300);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function enterApp() {
    if (navigating) return;
    setNavigating(true);
    router.push("/login");
  }

  return (
    <main className="bg-paper-grid relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div className="relative z-10 w-full max-w-md rounded-xl border border-[#141413] bg-white p-8 shadow-[8px_8px_0px_#141413]">
        <div className="flex items-center justify-between border-b border-[#E0DDD4] pb-5">
          <div className="flex items-center gap-3">
            <BrandMark size={32} />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#141413]">
                {APP_NAME}
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E04F26]">
                AI MEMORY ENGINE
              </p>
            </div>
          </div>
          <span className="rounded border border-[#DDD9D0] bg-[#F4F2ED] px-2 py-0.5 font-mono text-[10px] text-[#63625C]">
            V1.0
          </span>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#63625C]">
          {APP_TAGLINE} Initializing semantic vector index, OCR extractor, and
          deadline scheduler.
        </p>

        {/* Progress Track */}
        <div className="mt-6">
          <div className="mb-1.5 flex justify-between font-mono text-[10px] text-[#63625C]">
            <span>{navigating ? "OPENING WORKSPACE…" : "BOOTING WORKSPACE"}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E1]">
            <div
              className="h-full bg-[#E04F26] transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={enterApp}
          className="mt-7 w-full rounded-md bg-[#141413] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F2ED] transition hover:bg-[#E04F26]"
        >
          {navigating ? "Opening…" : `Enter ${APP_NAME} →`}
        </button>
      </div>
    </main>
  );
}
