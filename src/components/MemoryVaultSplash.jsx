"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

export default function MemoryVaultSplash() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setVisible(true);

    // Animate progress bar
    const start = Date.now();
    const duration = 3200;

    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct < 100) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const timer = setTimeout(() => {
      enterApp();
    }, 3400);

    return () => clearTimeout(timer);
  }, []);

  function enterApp() {
    setLeaving(true);
    setTimeout(() => {
      router.push("/entry");
    }, 600);
  }

  return (
    <main
      className={`relative flex min-h-screen items-center justify-center overflow-hidden bg-gray-950 text-white transition-opacity duration-600 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute left-1/3 top-1/3 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      {/* Main content */}
      <div
        className={`relative z-10 flex flex-col items-center text-center transition-all duration-700 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        }`}
      >
        {/* Logo mark */}
        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-600 shadow-2xl shadow-indigo-600/40">
          <Zap className="h-10 w-10 text-white" strokeWidth={2} />
        </div>

        {/* Brand name */}
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
          {APP_NAME}
        </h1>

        <p className="mt-3 text-base text-gray-400 sm:text-lg">
          {APP_TAGLINE}
        </p>

        {/* Progress bar */}
        <div className="mt-10 h-0.5 w-48 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-indigo-500 transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-4 text-xs uppercase tracking-[0.3em] text-gray-600">
          Initializing
        </p>

        {/* Enter button */}
        <button
          onClick={enterApp}
          className="mt-8 rounded-full border border-white/10 bg-white/5 px-6 py-2.5 text-sm text-gray-300 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
        >
          Enter {APP_NAME} →
        </button>
      </div>
    </main>
  );
}
