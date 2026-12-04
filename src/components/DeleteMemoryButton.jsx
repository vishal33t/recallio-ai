"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X, Check } from "lucide-react";

export default function DeleteMemoryButton({
  memoryId,
  compact = false,
  onDeleted,
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete(event) {
    event?.preventDefault();
    event?.stopPropagation();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/screenshots/${memoryId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Delete failed.");
        return;
      }

      if (onDeleted) {
        onDeleted(memoryId);
      } else {
        router.push("/dashboard/memories");
        router.refresh();
      }
    } catch {
      setError("Network error while deleting.");
    } finally {
      setLoading(false);
    }
  }

  if (confirming) {
    return (
      <div
        className="inline-flex flex-wrap items-center gap-1.5"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="inline-flex items-center gap-1 rounded-md bg-[#C8372D] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-white transition hover:bg-[#a82920] disabled:opacity-50"
        >
          <Check className="h-3 w-3" />
          {loading ? "DELETING…" : "CONFIRM DELETE"}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setConfirming(false);
            setError("");
          }}
          disabled={loading}
          className="inline-flex items-center gap-1 rounded-md border border-[#DDD9D0] bg-white px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#63625C] transition hover:border-[#141413] hover:text-[#141413]"
        >
          <X className="h-3 w-3" />
          CANCEL
        </button>
        {error && (
          <span className="font-mono text-[10px] text-[#C8372D]">{error}</span>
        )}
      </div>
    );
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setConfirming(true);
        }}
        title="Delete image manually"
        aria-label="Delete image manually"
        className="inline-flex items-center gap-1 rounded border border-[#E0DDD4] bg-[#F4F2ED] px-2 py-1 font-mono text-[10px] font-semibold text-[#63625C] transition hover:border-[#C8372D] hover:bg-[#C8372D]/10 hover:text-[#C8372D]"
      >
        <Trash2 className="h-3 w-3" />
        DELETE
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setConfirming(true);
      }}
      className="inline-flex items-center gap-1.5 rounded-md border border-[#C8372D]/40 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#C8372D] transition hover:bg-[#C8372D] hover:text-white"
    >
      <Trash2 className="h-3.5 w-3.5" />
      DELETE IMAGE
    </button>
  );
}
