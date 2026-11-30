import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getUserMemories } from "@/services/memoryService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import StatCard from "@/components/StatCard";
import MemoryCard from "@/components/MemoryCard";
import {
  Upload,
  ArrowRight,
  Sparkles,
  Layers,
} from "lucide-react";
import { APP_NAME } from "@/lib/brand";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const categoryConfig = {
  job: { label: "Jobs", color: "bg-blue-500", badge: "bg-blue-50 text-blue-700" },
  internship: { label: "Internships", color: "bg-violet-500", badge: "bg-violet-50 text-violet-700" },
  course: { label: "Courses", color: "bg-amber-500", badge: "bg-amber-50 text-amber-700" },
  product: { label: "Products", color: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700" },
  event: { label: "Events", color: "bg-rose-500", badge: "bg-rose-50 text-rose-700" },
  other: { label: "Other", color: "bg-gray-400", badge: "bg-gray-50 text-gray-700" },
};

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Get user's first name
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });
  const firstName = (dbUser?.name || session.user.name || "there")
    .split(" ")[0];

  const memories = await getUserMemories(session.user.id);

  // ── Stats ──────────────────────────────────────────────────────────
  const totalMemories = memories.length;

  const opportunities = memories.filter(
    (m) => m.category === "job" || m.category === "internship"
  ).length;

  const processedMemories = memories.filter(
    (m) => m.status === "processed"
  ).length;

  const upcomingDeadlines = memories.filter((m) => {
    const deadline = m.extractedInformation?.deadline;
    if (!deadline) return false;
    return new Date(deadline) >= new Date();
  }).length;

  // ── Category counts ───────────────────────────────────────────────
  const categoryCounts = {};
  memories.forEach((m) => {
    if (!m.category) return;
    categoryCounts[m.category] = (categoryCounts[m.category] || 0) + 1;
  });

  const greeting = getGreeting();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-64">
        <DashboardHeader />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl space-y-8">

            {/* ── Welcome ─────────────────────────────────────────── */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                  {greeting}, {firstName} 👋
                </h1>
                <p className="mt-1 text-gray-500">
                  Here&apos;s what&apos;s happening in your {APP_NAME} today.
                </p>
              </div>

              <Link
                href="/dashboard/upload"
                className="hidden items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:flex"
              >
                <Upload className="h-4 w-4" />
                Upload
              </Link>
            </div>

            {/* ── Stats ───────────────────────────────────────────── */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Saved Memories"
                value={totalMemories}
                description="Total screenshots captured"
                icon="Brain"
                color="indigo"
              />
              <StatCard
                title="Opportunities"
                value={opportunities}
                description="Jobs & internships found"
                icon="Briefcase"
                color="violet"
              />
              <StatCard
                title="Upcoming Deadlines"
                value={upcomingDeadlines}
                description="Reminders set for you"
                icon="CalendarClock"
                color="amber"
              />
              <StatCard
                title="Processed"
                value={processedMemories}
                description={`${totalMemories - processedMemories} still pending`}
                icon="CheckCircle2"
                color="emerald"
              />
            </div>

            {/* ── Category Overview ────────────────────────────────── */}
            {Object.keys(categoryCounts).length > 0 && (
              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-gray-400" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Memory Categories
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Object.entries(categoryCounts).map(([cat, count]) => {
                    const cfg = categoryConfig[cat] || categoryConfig.other;
                    const pct = Math.min((count / totalMemories) * 100, 100);

                    return (
                      <Link
                        key={cat}
                        href={`/dashboard/${cat === "job" ? "jobs" : cat === "internship" ? "internships" : cat + "s"}`}
                        className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${cfg.badge}`}
                          >
                            {cfg.label}
                          </span>
                          <span className="text-2xl font-bold text-gray-900">
                            {count}
                          </span>
                        </div>

                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full transition-all ${cfg.color}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <p className="mt-2 text-xs text-gray-400 group-hover:text-indigo-500">
                          View all →
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ── Recent Memories ──────────────────────────────────── */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gray-400" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Recent Memories
                  </h2>
                </div>

                <Link
                  href="/dashboard/memories"
                  className="flex items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {memories.length === 0 ? (
                /* ── Empty State ─────────────────────────────────── */
                <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50">
                    <Upload className="h-7 w-7 text-indigo-500" />
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    No memories yet
                  </h3>

                  <p className="mt-1.5 text-sm text-gray-500">
                    Upload your first screenshot to start building your
                    personal knowledge base.
                  </p>

                  <Link
                    href="/dashboard/upload"
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Screenshot
                  </Link>
                </div>
              ) : (
                <div className="grid gap-3">
                  {memories.slice(0, 5).map((memory) => (
                    <MemoryCard key={memory.id} memory={memory} />
                  ))}
                </div>
              )}
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
