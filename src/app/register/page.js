"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import BrandMark from "@/components/BrandMark";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      router.push("/login");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-paper-grid flex min-h-screen flex-col justify-between p-4 sm:p-8">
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

      <div className="mx-auto my-8 w-full max-w-md">
        <div className="overflow-hidden rounded-xl border border-[#141413] bg-white shadow-[6px_6px_0px_#141413]">
          <div className="flex items-center justify-between bg-[#141413] px-6 py-4 text-[#F4F2ED]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E04F26]">
                NEW WORKSPACE
              </p>
              <h1 className="mt-0.5 text-lg font-bold tracking-tight">
                Create your {APP_NAME} account
              </h1>
            </div>
            <BrandMark size={26} dark />
          </div>

          <div className="p-6">
            <p className="text-xs leading-relaxed text-[#63625C]">
              {APP_TAGLINE} Turn screenshots into structured career data, skills
              analytics, and searchable notes.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-md border border-[#DDD9D0] bg-[#F4F2ED]/40 px-3.5 py-2.5 text-sm text-[#141413] outline-none transition placeholder:text-[#9A9890] focus:border-[#E04F26] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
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
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={handleChange}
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
                <span>{loading ? "Creating…" : "Create Account"}</span>
                {!loading && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-[#E0DDD4] pt-4 text-xs text-[#63625C]">
              <span>Already registered?</span>
              <Link
                href="/login"
                className="font-mono font-semibold text-[#141413] underline decoration-[#E04F26] underline-offset-4 hover:text-[#E04F26]"
              >
                SIGN IN →
              </Link>
            </div>
          </div>
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 border-t border-[#DDD9D0] pt-4 font-mono text-[10px] uppercase tracking-wider text-[#63625C]">
        <span>VISION AI + TESSERACT OCR</span>
        <span>PGVECTOR SEMANTIC RAG</span>
        <span>AUTO DEADLINE REMINDERS</span>
      </footer>
    </main>
  );
}
