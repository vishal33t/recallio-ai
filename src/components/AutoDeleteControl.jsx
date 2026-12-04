"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Trash2, CheckCircle2 } from "lucide-react";

const OPTIONS = [
  {
    value: "off",
    days: null,
    label: "Manual only (Off)",
    short: "OFF",
    hint: "Images stay until you delete them manually.",
  },
  {
    value: "7",
    days: 7,
    label: "1 Week after deadline",
    short: "1W AFTER DEADLINE",
    hint: "Deletes deadline memories 7 days past due date; non-deadline stay until manual delete.",
  },
  {
    value: "30",
    days: 30,
    label: "1 Month",
    short: "1 MONTH",
    hint: "Auto-deletes expired deadline & non-deadline images after 30 days to save storage.",
  },
  {
    value: "90",
    days: 90,
    label: "3 Months",
    short: "3 MONTHS",
    hint: "Auto-deletes expired deadline & non-deadline images after 90 days.",
  },
  {
    value: "180",
    days: 180,
    label: "6 Months",
    short: "6 MONTHS",
    hint: "Auto-deletes expired deadline & non-deadline images after 180 days.",
  },
];

export default function AutoDeleteControl({
  initialEnabled = false,
  initialDays = 30,
  compact = false,
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(Boolean(initialEnabled));
  const [days, setDays] = useState([7, 30, 90, 180].includes(initialDays) ? initialDays : 30);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  const activeValue = enabled ? String(days) : "off";
  const currentOption =
    OPTIONS.find((o) => o.value === activeValue) || OPTIONS[0];

  async function savePolicy(nextEnabled, nextDays) {
    setSaving(true);
    setError("");
    setStatusMsg("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          autoDeleteExpired: nextEnabled,
          autoDeleteDays: nextDays,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not update auto-delete policy.");
      }

      setEnabled(Boolean(data.user.autoDeleteExpired));
      setDays(data.user.autoDeleteDays);

      if (data.cleanedUp > 0) {
        setStatusMsg(
          `Saved · ${data.cleanedUp} expired ${
            data.cleanedUp === 1 ? "image" : "images"
          } removed`
        );
      } else {
        setStatusMsg(
          data.user.autoDeleteExpired ? "Auto-delete enabled" : "Auto-delete off"
        );
      }

      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCleanNow() {
    setSaving(true);
    setError("");
    setStatusMsg("");
    try {
      const response = await fetch("/api/memories/cleanup", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Cleanup failed.");
      setStatusMsg(
        data.deletedCount > 0
          ? `Cleaned ${data.deletedCount} expired ${
              data.deletedCount === 1 ? "image" : "images"
            }`
          : "Storage already clean"
      );
      if (data.deletedCount > 0) router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (compact) {
    return (
      <div className="rounded-xl border border-[#DDD9D0] bg-white p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 rounded-md border border-[#E0DDD4] bg-[#F4F2ED] p-1.5 text-[#E04F26]">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
                  Auto-Delete Storage Policy
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    enabled
                      ? "bg-[#0F766E]/10 text-[#0F766E]"
                      : "bg-[#ECE9E1] text-[#63625C]"
                  }`}
                >
                  {enabled ? `ON · ${currentOption.short}` : "OFF · MANUAL"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#63625C]">
                {currentOption.hint}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {OPTIONS.map((opt) => {
              const selected = activeValue === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    opt.value === "off"
                      ? savePolicy(false, days)
                      : savePolicy(true, opt.days)
                  }
                  className={`rounded-md border px-2.5 py-1.5 font-mono text-[10px] font-semibold transition disabled:opacity-50 ${
                    selected
                      ? "border-[#141413] bg-[#141413] text-[#F4F2ED]"
                      : "border-[#DDD9D0] bg-[#F4F2ED]/50 text-[#63625C] hover:border-[#141413] hover:text-[#141413]"
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}

            {enabled && (
              <button
                type="button"
                disabled={saving}
                onClick={handleCleanNow}
                className="inline-flex items-center gap-1 rounded-md border border-[#E04F26]/40 bg-[#E04F26]/10 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#E04F26] transition hover:bg-[#E04F26] hover:text-white disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" />
                CLEAN NOW
              </button>
            )}
          </div>
        </div>

        {(statusMsg || error) && (
          <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[11px]">
            {statusMsg && (
              <span className="inline-flex items-center gap-1 text-[#0F766E]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {statusMsg}
              </span>
            )}
            {error && <span className="text-[#C8372D]">{error}</span>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#DDD9D0] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E0DDD4] pb-4">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E04F26]">
            STORAGE RETENTION
          </span>
          <h2 className="mt-1 text-lg font-bold text-[#141413]">
            Automatic Image Deletion
          </h2>
          <p className="mt-1 text-xs text-[#63625C]">
            Free Supabase storage automatically after deadlines pass or after 1,
            3, or 6 months (including non-deadline screenshots).
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => savePolicy(!enabled, days)}
          className={`rounded-md px-3.5 py-2 font-mono text-xs font-semibold transition disabled:opacity-50 ${
            enabled
              ? "bg-[#0F766E] text-white hover:bg-[#0b5c56]"
              : "border border-[#DDD9D0] bg-[#F4F2ED] text-[#141413] hover:border-[#141413]"
          }`}
        >
          {enabled ? "AUTO-DELETE: ON" : "AUTO-DELETE: OFF"}
        </button>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {OPTIONS.filter((o) => o.value !== "off").map((opt) => {
          const selected = enabled && days === opt.days;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={saving}
              onClick={() => savePolicy(true, opt.days)}
              className={`rounded-lg border p-3.5 text-left transition disabled:opacity-50 ${
                selected
                  ? "border-[#141413] bg-[#181816] text-[#F4F2ED]"
                  : "border-[#DDD9D0] bg-[#F4F2ED]/40 text-[#141413] hover:border-[#141413]"
              }`}
            >
              <p className="font-mono text-xs font-semibold uppercase">
                {opt.label}
              </p>
              <p
                className={`mt-1 text-xs ${
                  selected ? "text-[#9A9890]" : "text-[#63625C]"
                }`}
              >
                {opt.hint}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          {statusMsg && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#0F766E]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {statusMsg}
            </span>
          )}
          {error && (
            <span className="font-mono text-xs text-[#C8372D]">{error}</span>
          )}
        </div>

        {enabled && (
          <button
            type="button"
            disabled={saving}
            onClick={handleCleanNow}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E04F26] px-3 py-1.5 font-mono text-xs font-semibold text-[#E04F26] transition hover:bg-[#E04F26] hover:text-white disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            RUN CLEANUP NOW
          </button>
        )}
      </div>
    </div>
  );
}
