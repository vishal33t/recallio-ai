"use client";

import Link from "next/link";
import {
  Download,
  FileJson,
  ArrowUpRight,
  Cpu,
  CalendarClock,
  Building2,
  Sparkles,
} from "lucide-react";

const CATEGORY_COLORS = {
  job: "#E04F26",
  internship: "#0F766E",
  course: "#B45309",
  product: "#141413",
  event: "#6D28D9",
  travel: "#0369A1",
  research: "#4338CA",
  idea: "#BE123C",
  other: "#78716C",
};

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AnalyticsView({ analytics }) {
  const {
    summary,
    reminders,
    categories,
    timeline,
    topSkills,
    topCompanies,
    upcomingDeadlines,
    exportRows,
  } = analytics;

  const maxTimelineCount = Math.max(...timeline.map((d) => d.count), 1);
  const maxSkillCount = Math.max(...topSkills.map((s) => s.count), 1);
  const embeddingCoverage = summary.totalMemories
    ? Math.round((summary.embeddedCount / summary.totalMemories) * 100)
    : 0;

  function handleExportJson() {
    downloadFile(
      `recallio-memories-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(exportRows, null, 2),
      "application/json"
    );
  }

  function handleExportCsv() {
    const headers = [
      "id",
      "title",
      "category",
      "status",
      "company",
      "role",
      "location",
      "deadline",
      "skills",
      "summary",
      "createdAt",
    ];
    const lines = [
      headers.join(","),
      ...exportRows.map((row) =>
        headers.map((h) => escapeCsvCell(row[h])).join(",")
      ),
    ];
    downloadFile(
      `recallio-memories-${new Date().toISOString().slice(0, 10)}.csv`,
      lines.join("\n"),
      "text/csv;charset=utf-8;"
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD9D0] pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E04F26]">
            TELEMETRY &amp; CAREER INTELLIGENCE
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            Vault Analytics
          </h1>
          <p className="mt-1 text-sm text-[#63625C]">
            Skills extracted across your opportunities, capture velocity, and
            AI indexing health.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exportRows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DDD9D0] bg-white px-3 py-2 font-mono text-xs font-medium text-[#141413] transition hover:border-[#141413] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-[#E04F26]" />
            EXPORT CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={exportRows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3 py-2 font-mono text-xs font-medium text-[#F4F2ED] transition hover:bg-[#E04F26] disabled:opacity-40"
          >
            <FileJson className="h-3.5 w-3.5" />
            EXPORT JSON
          </button>
        </div>
      </div>

      {/* KPI Telemetry Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricTile
          code="01 / ARCHIVE"
          label="Total Captures"
          value={summary.totalMemories}
          detail={`${summary.opportunitiesCount} jobs & internships`}
        />
        <MetricTile
          code="02 / VISION + OCR"
          label="Extraction Success"
          value={`${summary.successRate}%`}
          detail={`${summary.processedCount} processed · ${summary.failedCount} failed`}
          accent="pine"
        />
        <MetricTile
          code="03 / PGVECTOR"
          label="Semantic Index"
          value={`${embeddingCoverage}%`}
          detail={`${summary.embeddedCount} 3072-d vectors stored`}
        />
        <MetricTile
          code="04 / DEADLINES"
          label="Urgent (≤ 7 Days)"
          value={summary.urgentDeadlinesCount}
          detail={`${reminders.upcoming} active reminders`}
          accent={summary.urgentDeadlinesCount > 0 ? "signal" : "default"}
        />
      </div>

      {/* Charts Row: Capture Velocity + Category Mix */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 14-Day Capture Velocity */}
        <section className="rounded-xl border border-[#DDD9D0] bg-white p-5 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#141413]">
                14-Day Capture Velocity
              </h2>
              <p className="text-xs text-[#63625C]">
                Daily screenshots ingested into Recallio
              </p>
            </div>
            <span className="rounded bg-[#F4F2ED] px-2 py-1 font-mono text-[10px] font-semibold text-[#63625C]">
              LAST 14 DAYS
            </span>
          </div>

          <div className="flex h-44 items-end gap-1.5 border-b border-[#E0DDD4] pb-2">
            {timeline.map((day) => {
              const heightPct = day.count
                ? Math.max((day.count / maxTimelineCount) * 100, 12)
                : 4;
              return (
                <div
                  key={day.date}
                  className="group relative flex flex-1 flex-col items-center justify-end h-full"
                >
                  {/* Hover tooltip */}
                  <div className="pointer-events-none absolute -top-7 hidden rounded bg-[#141413] px-1.5 py-0.5 font-mono text-[10px] text-white group-hover:block whitespace-nowrap">
                    {day.label}: {day.count}
                  </div>
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      day.count > 0
                        ? "bg-[#141413] group-hover:bg-[#E04F26]"
                        : "bg-[#ECE9E1]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex justify-between font-mono text-[10px] text-[#8E8C84]">
            <span>{timeline[0]?.label}</span>
            <span>{timeline[Math.floor(timeline.length / 2)]?.label}</span>
            <span>{timeline[timeline.length - 1]?.label}</span>
          </div>
        </section>

        {/* Category Mix */}
        <section className="rounded-xl border border-[#DDD9D0] bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#141413]">
                Category Distribution
              </h2>
              <p className="text-xs text-[#63625C]">
                Auto-classified memory breakdown
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#141413]">
              {categories.length} TYPES
            </span>
          </div>

          {categories.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#63625C]">
              Upload screenshots to see category distribution.
            </p>
          ) : (
            <>
              {/* Stacked proportional bar */}
              <div className="mb-5 flex h-3 w-full overflow-hidden rounded-full bg-[#ECE9E1]">
                {categories.map((item) => (
                  <div
                    key={item.category}
                    title={`${item.category}: ${item.count}`}
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor:
                        CATEGORY_COLORS[item.category] || CATEGORY_COLORS.other,
                    }}
                  />
                ))}
              </div>

              <div className="space-y-2.5">
                {categories.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{
                          backgroundColor:
                            CATEGORY_COLORS[item.category] ||
                            CATEGORY_COLORS.other,
                        }}
                      />
                      <span className="font-medium capitalize text-[#141413]">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-[#63625C]">{item.percentage}%</span>
                      <span className="w-6 text-right font-semibold text-[#141413]">
                        {item.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Career Intelligence Row: Top Skills + Companies + Deadlines */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Extracted Skills Demand */}
        <section className="rounded-xl border border-[#DDD9D0] bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#E04F26]" />
              <h2 className="text-sm font-semibold text-[#141413]">
                Most Requested Skills
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase text-[#63625C]">
              TOP {topSkills.length}
            </span>
          </div>

          {topSkills.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#63625C]">
              Skills extracted from jobs, internships, and courses will rank
              here automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {topSkills.map((skill) => (
                <div key={skill.name}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141413]">
                      {skill.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#63625C]">
                      {skill.count} {skill.count === 1 ? "mention" : "mentions"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E1]">
                    <div
                      className="h-full rounded-full bg-[#E04F26]"
                      style={{
                        width: `${Math.round(
                          (skill.count / maxSkillCount) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top Organizations + AI Pipeline */}
        <section className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#DDD9D0] bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#141413]" />
              <h2 className="text-sm font-semibold text-[#141413]">
                Saved Organizations
              </h2>
            </div>

            {topCompanies.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#63625C]">
                No organizations extracted yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {topCompanies.map((company) => (
                  <span
                    key={company.name}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#DDD9D0] bg-[#F4F2ED] px-2.5 py-1 text-xs font-medium text-[#141413]"
                  >
                    <span>{company.name}</span>
                    <span className="font-mono text-[10px] text-[#E04F26]">
                      ×{company.count}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Pipeline & Reminder Health */}
          <div className="rounded-xl border border-[#DDD9D0] bg-[#181816] p-5 text-[#F4F2ED]">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#E04F26]" />
                <h2 className="text-sm font-semibold">Reminder Execution</h2>
              </div>
              <span className="font-mono text-xs text-[#0F766E]">
                {reminders.completionRate}% DONE
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-white/5 p-3">
                <p className="font-mono text-lg font-bold">{reminders.total}</p>
                <p className="font-mono text-[10px] text-[#9A9890]">TOTAL</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="font-mono text-lg font-bold text-[#E04F26]">
                  {reminders.automatic}
                </p>
                <p className="font-mono text-[10px] text-[#9A9890]">AUTO-AI</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="font-mono text-lg font-bold text-[#2DD4BF]">
                  {reminders.completed}
                </p>
                <p className="font-mono text-[10px] text-[#9A9890]">DONE</p>
              </div>
            </div>
          </div>
        </section>

        {/* Deadline Radar */}
        <section className="rounded-xl border border-[#DDD9D0] bg-white p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#B45309]" />
              <h2 className="text-sm font-semibold text-[#141413]">
                Deadline Radar
              </h2>
            </div>
            <Link
              href="/dashboard/reminders"
              className="font-mono text-[10px] text-[#E04F26] hover:underline"
            >
              MANAGE →
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#63625C]">
              No upcoming deadlines detected.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcomingDeadlines.map((item) => (
                <Link
                  key={item.id}
                  href={`/dashboard/memories/${item.id}`}
                  className="group flex items-start justify-between gap-2 rounded-lg border border-[#E0DDD4] bg-[#F4F2ED]/50 p-2.5 transition hover:border-[#E04F26] hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#141413] group-hover:text-[#E04F26]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-[#63625C]">
                      {item.company || item.category}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      item.daysLeft <= 3
                        ? "bg-[#E04F26] text-white"
                        : "bg-[#ECE9E1] text-[#141413]"
                    }`}
                  >
                    T-{item.daysLeft}D
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function MetricTile({ code, label, value, detail, accent = "default" }) {
  const valueColor =
    accent === "signal"
      ? "text-[#E04F26]"
      : accent === "pine"
      ? "text-[#0F766E]"
      : "text-[#141413]";

  return (
    <div className="rounded-xl border border-[#DDD9D0] bg-white p-5">
      <p className="font-mono text-[10px] font-semibold tracking-widest text-[#8E8C84]">
        {code}
      </p>
      <p className={`mt-2 font-mono text-3xl font-bold ${valueColor}`}>
        {value}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#141413]">{label}</p>
      <p className="mt-0.5 text-xs text-[#63625C]">{detail}</p>
    </div>
  );
}
