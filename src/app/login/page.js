"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import BrandMark from "@/components/BrandMark";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <main className="bg-paper-grid flex min-h-screen flex-col justify-between p-4 sm:p-8">
      {/* Top Specimen Bar */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-[#DDD9D0] pb-4">
        <div className="flex items-center gap-2.5">
          <BrandMark size={24} />
          <span className="text-base font-bold tracking-tight text-[#141413]">
            {APP_NAME}
          </span>
        </div>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#63625C]">
          PERSONAL MEMORY ENGINE · V1
        </span>
      </header>

      {/* Center Architectural Card */}
      <div className="mx-auto my-8 w-full max-w-md">
        <div className="overflow-hidden rounded-xl border border-[#141413] bg-white shadow-[6px_6px_0px_#141413]">
          {/* Dark Specimen Header */}
          <div className="flex items-center justify-between bg-[#141413] px-6 py-4 text-[#F4F2ED]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E04F26]">
                AUTHENTICATION
              </p>
              <h1 className="mt-0.5 text-lg font-bold tracking-tight">
                Sign in to your vault
              </h1>
            </div>
            <BrandMark size={26} dark />
          </div>

          <div className="p-6">
            <p className="text-xs leading-relaxed text-[#63625C]">
              {APP_TAGLINE} Access your extracted screenshots, semantic search,
              and deadline alerts.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-md border border-[#DDD9D0] bg-[#F4F2ED]/40 px-3.5 py-2.5 text-sm text-[#141413] outline-none transition placeholder:text-[#9A9890] focus:border-[#E04F26] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-md border border-[#DDD9D0] bg-[#F4F2ED]/40 px-3.5 py-2.5 text-sm text-[#141413] outline-none transition placeholder:text-[#9A9890] focus:border-[#E04F26] focus:bg-white"
                />
              </div>

              {error && (
                <div className="rounded-md border border-[#C8372D]/30 bg-[#C8372D]/10 px-3.5 py-2.5 text-xs font-medium text-[#C8372D]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#E04F26] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#141413] disabled:opacity-50"
              >
                <span>{loading ? "Authenticating…" : "Enter Workspace"}</span>
                {!loading && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-[#E0DDD4] pt-4 text-xs text-[#63625C]">
              <span>New to {APP_NAME}?</span>
              <Link
                href="/register"
                className="font-mono font-semibold text-[#141413] underline decoration-[#E04F26] underline-offset-4 hover:text-[#E04F26]"
              >
                CREATE ACCOUNT →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Capabilities Strip */}
      <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 border-t border-[#DDD9D0] pt-4 font-mono text-[10px] uppercase tracking-wider text-[#63625C]">
        <span>VISION AI + TESSERACT OCR</span>
        <span>PGVECTOR SEMANTIC RAG</span>
        <span>AUTO DEADLINE REMINDERS</span>
      </footer>
    </main>
  );
}
