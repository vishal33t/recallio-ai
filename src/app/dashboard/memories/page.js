import { after } from "next/server";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserMemories } from "@/services/memoryService";
import {
  cleanupExpiredMemoriesForUser,
  getUserRetentionSettings,
} from "@/services/cleanupService";
import Link from "next/link";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import MemorySearch from "@/components/MemorySearch";
import AutoDeleteControl from "@/components/AutoDeleteControl";
import { Plus } from "lucide-react";

export default async function MemoriesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  after(() =>
    cleanupExpiredMemoriesForUser(session.user.id).catch((err) =>
      console.error("Background retention cleanup error:", err?.message)
    )
  );

  const [memories, retention] = await Promise.all([
    getUserMemories(session.user.id),
    getUserRetentionSettings(session.user.id),
  ]);

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="All Memories"
          subtitle="Keyword + pgvector semantic search archive"
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DDD9D0] pb-5 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E04F26]">
                  ARCHIVE INDEX
                </span>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
                  Memory Vault
                </h1>
                <p className="mt-1 font-mono text-xs text-[#63625C]">
                  {memories.length} {memories.length === 1 ? "MEMORY" : "MEMORIES"} INDEXED
                </p>
              </div>

              <Link
                href="/dashboard/upload"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
              >
                <Plus className="h-3.5 w-3.5" />
                CAPTURE MEMORY
              </Link>
            </div>

            <AutoDeleteControl
              compact
              initialEnabled={retention.autoDeleteExpired}
              initialDays={retention.autoDeleteDays}
            />

            <MemorySearch initialMemories={memories} />
          </div>
        </main>
      </div>
    </div>
  );
}
