import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMemoriesByCategory } from "@/services/memoryService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import CategoryMemoryList from "@/components/CategoryMemoryList";

export default async function JobsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const memories = await getMemoriesByCategory(session.user.id, "job");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-64">
        <DashboardHeader
          title="Jobs"
          subtitle="AI-detected job opportunities"
        />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl">
            <CategoryMemoryList
              memories={memories}
              title="Jobs"
              description="AI-detected job opportunities saved in your Recallio."
            />
          </div>
        </main>
      </div>
    </div>
  );
}
