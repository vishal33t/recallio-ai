import { Suspense } from "react";
import { after } from "next/server";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { attachSignedImageUrls } from "@/lib/storage";
import { computeAnalyticsFromData } from "@/services/analyticsService";
import { cleanupExpiredMemoriesForUser } from "@/services/cleanupService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import MemoryCard from "@/components/MemoryCard";
import QuickAskCard from "@/components/QuickAskCard";
import {
  Plus,
  ArrowRight,
  CalendarClock,
  BarChart3,
  Upload,
} from "lucide-react";

const CATEGORY_LINKS = {
  job: "/dashboard/jobs",
  internship: "/dashboard/internships",
  course: "/dashboard/courses",
  product: "/dashboard/products",
  event: "/dashboard/events",
  other: "/dashboard/other",
};

function DashboardDataSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-56 animate-pulse rounded-xl bg-[#181816]/90 lg:col-span-5" />
        <div className="h-56 animate-pulse rounded-xl border border-[#DDD9D0] bg-white lg:col-span-4" />
        <div className="h-56 animate-pulse rounded-xl border border-[#DDD9D0] bg-white lg:col-span-3" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-xl border border-[#DDD9D0] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

async function DashboardDataSection({ userId }) {
  const [screenshots, reminders] = await Promise.all([
    prisma.screenshot.findMany({
      where: { userId },
      include: { extractedInformation: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reminder.findMany({
      where: { userId },
      orderBy: { remindAt: "asc" },
    }),
  ]);

  const [recentMemories, analytics] = await Promise.all([
    attachSignedImageUrls(screenshots.slice(0, 6)),
    Promise.resolve(computeAnalyticsFromData({ screenshots, reminders })),
  ]);

  const { summary, categories, upcomingDeadlines, topSkills } = analytics;

  return (
    <>
      {/* Bento Row 1: AI Ask + Deadline Radar + Telemetry Snapshot */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <QuickAskCard totalProcessed={summary.processedCount} />
        </div>

        {/* Deadline Radar */}
        <section className="flex flex-col justify-between rounded-xl border border-[#DDD9D0] bg-white p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B45309]">
                <CalendarClock className="h-3.5 w-3.5" />
                Deadline Radar
              </span>
              <Link
                href="/dashboard/reminders"
                className="font-mono text-[10px] text-[#63625C] hover:text-[#E04F26]"
              >
                VIEW ALL →
              </Link>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="mt-5 rounded-lg border border-dashed border-[#DDD9D0] bg-[#F4F2ED]/50 p-4 text-center">
                <p className="text-xs font-medium text-[#141413]">
                  No approaching deadlines
                </p>
                <p className="mt-1 text-[11px] text-[#63625C]">
                  Upload job or event screenshots and Recallio auto-detects due
                  dates.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {upcomingDeadlines.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    href={`/dashboard/memories/${item.id}`}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-[#E0DDD4] bg-[#F4F2ED]/40 px-3 py-2 transition hover:border-[#E04F26] hover:bg-white"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#141413] group-hover:text-[#E04F26]">
                        {item.title}
                      </p>
                      <p className="truncate font-mono text-[10px] text-[#63625C]">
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
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#F4F2ED] pt-3 font-mono text-[10px] text-[#63625C]">
            <span>URGENT (≤7D): {summary.urgentDeadlinesCount}</span>
            <span>ACTIVE REMINDERS: {analytics.reminders.upcoming}</span>
          </div>
        </section>

        {/* Vault Telemetry & Top Skills */}
        <section className="flex flex-col justify-between rounded-xl border border-[#DDD9D0] bg-white p-5 lg:col-span-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#63625C]">
                Vault Telemetry
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#0F766E]">
                {summary.successRate}% AI OK
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[#F4F2ED] p-3">
                <p className="font-mono text-2xl font-bold text-[#141413]">
                  {summary.totalMemories}
                </p>
                <p className="font-mono text-[10px] text-[#63625C]">MEMORIES</p>
              </div>
              <div className="rounded-lg bg-[#F4F2ED] p-3">
                <p className="font-mono text-2xl font-bold text-[#E04F26]">
                  {summary.opportunitiesCount}
                </p>
                <p className="font-mono text-[10px] text-[#63625C]">ROLES</p>
              </div>
            </div>

            {topSkills.length > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#8E8C84]">
                  Top Extracted Skills
                </p>
                <div className="flex flex-wrap gap-1">
                  {topSkills.slice(0, 5).map((s) => (
                    <span
                      key={s.name}
                      className="rounded border border-[#E0DDD4] bg-[#F4F2ED]/60 px-1.5 py-0.5 font-mono text-[10px] text-[#141413]"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/dashboard/analytics"
            className="mt-4 inline-flex items-center justify-between border-t border-[#F4F2ED] pt-3 font-mono text-[10px] font-semibold text-[#141413] transition hover:text-[#E04F26]"
          >
            <span>OPEN FULL ANALYTICS</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
      </div>

      {/* Category Quick Filter Strip */}
      {categories.length > 0 && (
        <section className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#8E8C84]">
            Collections:
          </span>
          {categories.map((cat) => {
            const href = CATEGORY_LINKS[cat.category] || "/dashboard/memories";
            return (
              <Link
                key={cat.category}
                href={href}
                className="inline-flex items-center gap-2 rounded-md border border-[#DDD9D0] bg-white px-3 py-1.5 text-xs font-medium capitalize text-[#141413] transition hover:border-[#E04F26] hover:text-[#E04F26]"
              >
                <span>{cat.category}</span>
                <span className="rounded bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] text-[#63625C]">
                  {cat.count}
                </span>
              </Link>
            );
          })}
        </section>
      )}

      {/* Recent Memories Gallery */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#141413]">
              Recent Captures
            </h2>
            <p className="text-xs text-[#63625C]">
              Latest screenshots parsed by Vision AI &amp; OCR
            </p>
          </div>

          <Link
            href="/dashboard/memories"
            className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#141413] transition hover:text-[#E04F26]"
          >
            BROWSE ALL
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentMemories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D5D1C7] bg-white p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-[#DDD9D0] bg-[#F4F2ED]">
              <Upload className="h-5 w-5 text-[#E04F26]" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#141413]">
              Your vault is empty
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-[#63625C]">
              Drop your first screenshot — job post, internship, course, or
              event — and Recallio will extract, categorize, and index it.
            </p>
            <Link
              href="/dashboard/upload"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#141413] px-4 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
            >
              <Plus className="h-3.5 w-3.5" />
              CAPTURE FIRST MEMORY
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {recentMemories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Run auto-delete retention cleanup in the background after sending HTML.
  after(() =>
    cleanupExpiredMemoriesForUser(session.user.id).catch((err) =>
      console.error("Background retention cleanup error:", err?.message)
    )
  );

  const firstName = (session.user.name || "there").split(" ")[0];
  const todayTag = new Date()
    .toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "2-digit",
    })
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Overview"
          subtitle="Personal memory command studio"
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl space-y-6">
            {/* Editorial Title Strip — renders immediately without waiting on DB */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#DDD9D0] pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E04F26]">
                  {todayTag} · WORKSPACE COMMAND
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#141413] sm:text-3xl">
                  Welcome back, {firstName}.
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/dashboard/analytics"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DDD9D0] bg-white px-3 py-2 font-mono text-xs font-medium text-[#141413] transition hover:border-[#141413]"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-[#E04F26]" />
                  ANALYTICS
                </Link>
                <Link
                  href="/dashboard/upload"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  CAPTURE SCREENSHOT
                </Link>
              </div>
            </div>

            <Suspense fallback={<DashboardDataSkeleton />}>
              <DashboardDataSection userId={session.user.id} />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
