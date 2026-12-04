"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight, Sparkles, Image as ImageIcon } from "lucide-react";
import DeleteMemoryButton from "@/components/DeleteMemoryButton";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "job", label: "Jobs" },
  { value: "internship", label: "Internships" },
  { value: "course", label: "Courses" },
  { value: "product", label: "Products" },
  { value: "event", label: "Events" },
  { value: "travel", label: "Travel" },
  { value: "research", label: "Research" },
  { value: "idea", label: "Ideas" },
  { value: "other", label: "Other" },
];

const SEARCH_MODES = [
  {
    value: "keyword",
    label: "Keyword Search",
    description: "Find memories using matching words.",
  },
  {
    value: "semantic",
    label: "Semantic Search",
    description: "Find memories based on meaning.",
  },
  {
    value: "combined",
    label: "Combined Search",
    description: "Combine keyword and meaning-based results.",
  },
];

function formatDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

function normalizeMemory(memory) {
  return {
    ...memory,
    imageUrl: String(memory.imageUrl || ""),
  };
}

function getMemoryTitle(memory) {
  return (
    memory.extractedInformation?.title ||
    memory.title ||
    memory.fileName ||
    "Untitled Memory"
  );
}

function getMemorySummary(memory) {
  return (
    memory.extractedInformation?.summary ||
    memory.summary ||
    ""
  );
}

function getMemoryCategory(memory) {
  return memory.category || "Uncategorized";
}

function mergeMemories(keywordMemories, semanticMemories) {
  const merged = [];
  const seenIds = new Set();

  // Keyword results come first.
  for (const memory of keywordMemories) {
    if (!seenIds.has(memory.id)) {
      seenIds.add(memory.id);
      merged.push(memory);
    }
  }

  // Add semantic results that aren't already included.
  for (const memory of semanticMemories) {
    if (!seenIds.has(memory.id)) {
      seenIds.add(memory.id);
      merged.push(memory);
    }
  }

  return merged;
}

export default function MemorySearch({ initialMemories }) {
  const [memories, setMemories] = useState(
    initialMemories.map(normalizeMemory)
  );

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [searchMode, setSearchMode] = useState("keyword");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Prevent an older request from overwriting newer search results.
  const requestIdRef = useRef(0);

  useEffect(() => {
    // When all filters are cleared, restore server-provided memories.
    if (!query.trim() && category === "all") {
      requestIdRef.current += 1;

      setMemories(initialMemories.map(normalizeMemory));
      setLoading(false);
      setErrorMessage("");
      setHasSearched(false);

      return;
    }

    const timer = setTimeout(() => {
      searchMemories();
    }, 400);

    return () => clearTimeout(timer);

    // Search when query, category, or search mode changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, category, searchMode, initialMemories]);

  async function fetchKeywordResults(params) {
    const response = await fetch(
      `/api/memories/search?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error("Keyword search failed.");
    }

    const data = await response.json();

    return (data.memories || []).map(normalizeMemory);
  }

  async function fetchSemanticResults(params) {
    const response = await fetch(
      `/api/memories/semantic-search?${params.toString()}`
    );

    if (!response.ok) {
      let message = "Semantic search failed.";

      try {
        const data = await response.json();

        if (data.error) {
          message = data.error;
        }
      } catch {
        // Keep the default error message.
      }

      throw new Error(message);
    }

    const data = await response.json();

    return (data.memories || []).map((memory) => {
      // The semantic API returns extracted information as
      // top-level fields rather than a nested relation.
      return normalizeMemory({
        ...memory,
        extractedInformation: {
          id: memory.informationId,
          title: memory.title,
          summary: memory.summary,
          company: memory.company,
          role: memory.role,
          deadline: memory.deadline,
          location: memory.location,
          skills: memory.skills || [],
        },
      });
    });
  }

  async function searchMemories() {
    const trimmedQuery = query.trim();

    // Avoid sending an empty semantic query to the embedding API.
    // With no query, use keyword search to apply the category filter.
    const effectiveMode =
      !trimmedQuery && searchMode !== "keyword"
        ? "keyword"
        : searchMode;

    const currentRequestId = ++requestIdRef.current;

    try {
      setLoading(true);
      setErrorMessage("");
      setHasSearched(true);

      const params = new URLSearchParams();

      if (trimmedQuery) {
        params.set("q", trimmedQuery);
      }

      if (category !== "all") {
        params.set("category", category);
      }

      let results = [];

      if (effectiveMode === "keyword") {
        results = await fetchKeywordResults(params);
      } else if (effectiveMode === "semantic") {
        results = await fetchSemanticResults(params);
      } else {
        // Combined search: run both searches concurrently.
        // If one fails, preserve the successful search results.
        const outcomes = await Promise.allSettled([
          fetchKeywordResults(params),
          fetchSemanticResults(params),
        ]);

        const keywordOutcome = outcomes[0];
        const semanticOutcome = outcomes[1];

        const keywordResults =
          keywordOutcome.status === "fulfilled"
            ? keywordOutcome.value
            : [];

        const semanticResults =
          semanticOutcome.status === "fulfilled"
            ? semanticOutcome.value
            : [];

        if (
          keywordOutcome.status === "rejected" &&
          semanticOutcome.status === "rejected"
        ) {
          throw new Error(
            "Both keyword and semantic search failed. Please try again."
          );
        }

        results = mergeMemories(
          keywordResults,
          semanticResults
        );

        if (keywordOutcome.status === "rejected") {
          console.error(
            "Keyword search failed:",
            keywordOutcome.reason
          );
        }

        if (semanticOutcome.status === "rejected") {
          console.error(
            "Semantic search failed:",
            semanticOutcome.reason
          );
        }
      }

      // Ignore results from an older request.
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      setMemories(results);
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      console.error("Memory search error:", error);

      setMemories([]);
      setErrorMessage(
        error.message || "Something went wrong while searching."
      );
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }

  return (
    <div>
      {/* Search Controls */}
      <div className="mb-8 space-y-4">
        {/* Search Input and Category */}
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9890]"
              aria-hidden="true"
            />

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles, extracted text, companies, or meaning..."
              aria-label="Search memories"
              className="w-full rounded-lg border border-[#DDD9D0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#141413] outline-none transition placeholder:text-[#9A9890] focus:border-[#E04F26]"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-[#DDD9D0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#141413] outline-none focus:border-[#E04F26]"
          >
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Search Mode */}
        <div>
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#63625C]">
            Retrieval Engine
          </p>

          <div className="grid gap-3 md:grid-cols-3">
            {SEARCH_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => setSearchMode(mode.value)}
                aria-pressed={searchMode === mode.value}
                className={`rounded-lg border p-3.5 text-left transition ${
                  searchMode === mode.value
                    ? "border-[#141413] bg-[#181816] text-[#F4F2ED]"
                    : "border-[#DDD9D0] bg-white text-[#141413] hover:border-[#141413]/40"
                }`}
              >
                <span className="flex items-center justify-between text-xs font-semibold">
                  <span>{mode.label}</span>
                  {mode.value !== "keyword" && (
                    <Sparkles
                      className={`h-3.5 w-3.5 ${
                        searchMode === mode.value
                          ? "text-[#E04F26]"
                          : "text-[#9A9890]"
                      }`}
                    />
                  )}
                </span>

                <span
                  className={`mt-1 block text-xs ${
                    searchMode === mode.value
                      ? "text-[#9A9890]"
                      : "text-[#63625C]"
                  }`}
                >
                  {mode.description}
                </span>
              </button>
            ))}
          </div>

          {searchMode === "semantic" && (
            <p className="mt-2 font-mono text-[11px] text-[#63625C]">
              PGVECTOR: Uses 3072-d Gemini embeddings to match conceptual meaning.
            </p>
          )}

          {searchMode === "combined" && (
            <p className="mt-2 font-mono text-[11px] text-[#63625C]">
              HYBRID: Ranks exact keyword matches first, followed by semantic vector neighbors.
            </p>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <p className="mb-4 font-mono text-xs text-[#63625C]" role="status">
          QUERYING ARCHIVE…
        </p>
      )}

      {/* Error */}
      {errorMessage && !loading && (
        <div
          className="mb-6 rounded-xl border border-[#C8372D]/30 bg-[#C8372D]/10 p-4 text-sm text-[#C8372D]"
          role="alert"
        >
          <p className="font-medium">We couldn&apos;t complete your search.</p>
          <p className="mt-1 text-xs">{errorMessage}</p>

          <button
            type="button"
            onClick={searchMemories}
            className="mt-3 rounded-md border border-[#C8372D]/40 bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#C8372D] hover:bg-[#C8372D]/10"
          >
            RETRY
          </button>
        </div>
      )}

      {/* Results Count */}
      {!loading && !errorMessage && hasSearched && (
        <p className="mb-4 font-mono text-xs uppercase tracking-wider text-[#63625C]">
          {memories.length}{" "}
          {memories.length === 1 ? "MEMORY" : "MEMORIES"} MATCHED
          {searchMode === "semantic" && query.trim()
            ? " · SEMANTIC"
            : searchMode === "combined" && query.trim()
              ? " · HYBRID"
              : ""}
        </p>
      )}

      {/* Results */}
      {!loading && memories.length === 0 && !errorMessage ? (
        <div className="rounded-xl border border-dashed border-[#D5D1C7] bg-white p-12 text-center">
          <Search
            className="mx-auto h-8 w-8 text-[#9A9890]"
            aria-hidden="true"
          />

          <h2 className="mt-4 text-base font-semibold text-[#141413]">
            No memories found
          </h2>

          <p className="mt-1 text-xs text-[#63625C]">
            Try a different search term, switch to Semantic Search, or clear the category filter.
          </p>
        </div>
      ) : (
        memories.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {memories.map((memory) => (
              <Link
                key={memory.id}
                href={`/dashboard/memories/${memory.id}`}
                className="group overflow-hidden rounded-xl border border-[#DDD9D0] bg-white transition hover:border-[#141413] hover:shadow-[0_4px_16px_rgba(20,20,19,0.06)]"
              >
                {memory.imageUrl ? (
                  <div className="h-52 w-full overflow-hidden border-b border-[#E0DDD4] bg-[#ECE9E1]">
                    <img
                      src={memory.imageUrl}
                      alt={memory.fileName || "Saved memory"}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex h-52 items-center justify-center border-b border-[#E0DDD4] bg-[#ECE9E1]">
                    <ImageIcon className="h-8 w-8 text-[#9A9890]" />
                  </div>
                )}

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-[#E0DDD4] bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413]">
                      {getMemoryCategory(memory)}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#9A9890] transition group-hover:text-[#E04F26]" />
                  </div>

                  <h2 className="mt-2.5 line-clamp-1 text-sm font-semibold text-[#141413] group-hover:text-[#E04F26]">
                    {getMemoryTitle(memory)}
                  </h2>

                  {getMemorySummary(memory) && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#63625C]">
                      {getMemorySummary(memory)}
                    </p>
                  )}

                  {memory.extractedInformation?.company && (
                    <p className="mt-2 truncate font-mono text-[11px] text-[#141413]">
                      {memory.extractedInformation.company}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F4F2ED] pt-2.5">
                    <span className="font-mono text-[10px] text-[#8E8C84]">
                      {formatDate(memory.createdAt)}
                    </span>
                    <DeleteMemoryButton
                      memoryId={memory.id}
                      compact
                      onDeleted={(deletedId) =>
                        setMemories((prev) =>
                          prev.filter((item) => item.id !== deletedId)
                        )
                      }
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
}