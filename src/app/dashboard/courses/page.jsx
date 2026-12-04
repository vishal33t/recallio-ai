import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMemoriesByCategory } from "@/services/memoryService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import CategoryMemoryList from "@/components/CategoryMemoryList";

export default async function CoursesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const memories = await getMemoriesByCategory(session.user.id, "course");

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Courses"
          subtitle="Courses and learning resources"
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <CategoryMemoryList
              memories={memories}
              title="Courses"
              description="Courses and learning resources saved in your Recallio."
            />
          </div>
        </main>
      </div>
    </div>
  );
}
