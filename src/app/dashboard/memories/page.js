import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserMemories } from "@/services/memoryService";
import Link from "next/link";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import MemorySearch from "@/components/MemorySearch";
import { Upload } from "lucide-react";

export default async function MemoriesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const memories = await getUserMemories(session.user.id);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-64">
        <DashboardHeader
          title="My Memories"
          subtitle="Everything you've saved and recalled"
        />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl">

            {/* Page header */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {memories.length} {memories.length === 1 ? "memory" : "memories"} saved
              </p>

              <Link
                href="/dashboard/upload"
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Upload className="h-4 w-4" />
                Upload Screenshot
              </Link>
            </div>

            {/* Search + Memory list */}
            <MemorySearch initialMemories={memories} />

          </div>
        </main>
      </div>
    </div>
  );
}
