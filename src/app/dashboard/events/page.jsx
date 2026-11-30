import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMemoriesByCategory } from "@/services/memoryService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import CategoryMemoryList from "@/components/CategoryMemoryList";

export default async function EventsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const memories = await getMemoriesByCategory(session.user.id, "event");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-64">
        <DashboardHeader
          title="Events"
          subtitle="Upcoming events and activities"
        />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl">
            <CategoryMemoryList
              memories={memories}
              title="Events"
              description="Events and important activities saved in your Recallio."
            />
          </div>
        </main>
      </div>
    </div>
  );
}
