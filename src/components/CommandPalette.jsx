"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  BarChart3,
  Upload,
  Layers,
  BellRing,
  ArrowUpRight,
  Command,
  X,
} from "lucide-react";

const QUICK_ACTIONS = [
  {
    label: "Ask Recallio AI",
    hint: "Query across your saved screenshots",
    href: "/dashboard/ask",
    icon: Sparkles,
    tag: "AI",
  },
  {
    label: "Capture New Screenshot",
    hint: "Upload image for OCR & Vision extraction",
    href: "/dashboard/upload",
    icon: Upload,
    tag: "ACTION",
  },
  {
    label: "Career & Memory Analytics",
    hint: "Skills, velocity & pipeline telemetry",
    href: "/dashboard/analytics",
    icon: BarChart3,
    tag: "DATA",
  },
  {
    label: "Browse All Memories",
    hint: "Keyword + pgvector semantic search",
    href: "/dashboard/memories",
    icon: Layers,
    tag: "VAULT",
  },
  {
    label: "Deadlines & Reminders",
    hint: "Manage scheduled alerts",
    href: "/dashboard/reminders",
    icon: BellRing,
    tag: "ALERTS",
  },
];

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/memories/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults((data.memories || []).slice(0, 5));
        }
      } catch {
        // Aborted or network error
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  function navigate(href) {
    setOpen(false);
    router.push(href);
  }

  const filteredActions = QUICK_ACTIONS.filter((action) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      action.label.toLowerCase().includes(q) ||
      action.hint.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex w-full max-w-sm items-center justify-between gap-3 rounded-md border border-[#DDD9D0] bg-white px-3 py-1.5 text-left text-xs text-[#63625C] transition hover:border-[#141413]/40 hover:text-[#141413]"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0 text-[#9A9890] group-hover:text-[#E04F26]" />
          <span className="truncate">Search memories, ask AI, or jump…</span>
        </span>
        <kbd className="hidden items-center gap-0.5 rounded border border-[#E0DDD4] bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#63625C] sm:inline-flex">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
            <div
              className="fixed inset-0 bg-[#141413]/45 backdrop-blur-xs"
              onClick={() => setOpen(false)}
            />

            <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-[#DDD9D0] bg-[#FFFFFF] shadow-2xl">
              {/* Search Input */}
              <div className="flex items-center gap-3 border-b border-[#E0DDD4] px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-[#E04F26]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && query.trim()) {
                      if (results.length > 0) {
                        navigate(`/dashboard/memories/${results[0].id}`);
                      } else {
                        navigate(
                          `/dashboard/ask?q=${encodeURIComponent(query.trim())}`
                        );
                      }
                    }
                  }}
                  placeholder="Type to search memories or ask Recallio AI…"
                  className="w-full bg-transparent text-sm text-[#141413] placeholder:text-[#9A9890] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded p-1 text-[#9A9890] hover:bg-[#F4F2ED] hover:text-[#141413]"
                  aria-label="Close command palette"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {/* Ask AI Direct Option when typing */}
                {query.trim() && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/dashboard/ask?q=${encodeURIComponent(query.trim())}`
                      )
                    }
                    className="mb-2 flex w-full items-center justify-between rounded-lg border border-[#E04F26]/25 bg-[#E04F26]/5 px-3 py-2.5 text-left transition hover:bg-[#E04F26]/10"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="h-4 w-4 text-[#E04F26]" />
                      <div>
                        <p className="text-sm font-medium text-[#141413]">
                          Ask Recallio AI: &ldquo;{query.trim()}&rdquo;
                        </p>
                        <p className="text-xs text-[#63625C]">
                          Run RAG search &amp; synthesis across all screenshots
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E04F26]">
                      ENTER ↵
                    </span>
                  </button>
                )}

                {/* Live Memory Results */}
                {query.trim() && (
                  <div className="mb-2">
                    <p className="px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#9A9890]">
                      {searching
                        ? "Searching Vault…"
                        : `Matching Memories (${results.length})`}
                    </p>

                    {!searching && results.length === 0 ? (
                      <p className="px-2 py-2 text-xs text-[#63625C]">
                        No direct keyword match — press Enter to ask Recallio AI
                        semantically.
                      </p>
                    ) : (
                      results.map((mem) => (
                        <button
                          key={mem.id}
                          type="button"
                          onClick={() =>
                            navigate(`/dashboard/memories/${mem.id}`)
                          }
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition hover:bg-[#F4F2ED]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#141413]">
                              {mem.extractedInformation?.title || mem.fileName}
                            </p>
                            <p className="truncate text-xs text-[#63625C]">
                              {mem.extractedInformation?.company ||
                                mem.category ||
                                "Memory"}
                            </p>
                          </div>
                          <span className="ml-3 shrink-0 rounded border border-[#E0DDD4] bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#63625C]">
                            {mem.category || "other"}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {/* Quick Actions */}
                {filteredActions.length > 0 && (
                  <div>
                    <p className="px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#9A9890]">
                      Workspace Commands
                    </p>
                    {filteredActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.href}
                          type="button"
                          onClick={() => navigate(action.href)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition hover:bg-[#F4F2ED]"
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 text-[#63625C]" />
                            <div>
                              <p className="text-sm font-medium text-[#141413]">
                                {action.label}
                              </p>
                              <p className="text-xs text-[#63625C]">
                                {action.hint}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-medium text-[#9A9890]">
                              {action.tag}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#9A9890]" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#E0DDD4] bg-[#F4F2ED]/60 px-4 py-2 font-mono text-[10px] text-[#63625C]">
                <span>RECALLIO COMMAND ENGINE</span>
                <span>ESC TO CLOSE</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
