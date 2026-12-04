"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyTextButton({ text, label = "Copy text" }) {
  const [copied, setCopied] = useState(false);

  if (!text) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-md border border-[#DDD9D0] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#141413] transition hover:border-[#141413]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#0F766E]" />
          COPIED
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-[#E04F26]" />
          {label.toUpperCase()}
        </>
      )}
    </button>
  );
}
