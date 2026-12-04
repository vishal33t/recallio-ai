import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getUserAnalytics } from "@/services/analyticsService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import AnalyticsView from "@/components/AnalyticsView";

export default async function AnalyticsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const analytics = await getUserAnalytics(session.user.id);

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Analytics"
          subtitle="Capture velocity, extracted skills & AI telemetry"
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <AnalyticsView analytics={analytics} />
          </div>
        </main>
      </div>
    </div>
  );
}
