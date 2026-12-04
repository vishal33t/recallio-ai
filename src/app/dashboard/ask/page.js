import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import AskAiStudio from "@/components/AskAiStudio";

export default async function AskAiPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const totalMemories = await prisma.screenshot.count({
    where: { userId: session.user.id, status: "processed" },
  });

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Ask Recallio AI"
          subtitle="Conversational RAG search across your screenshot archive"
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Suspense
              fallback={
                <div className="h-96 animate-pulse rounded-xl border border-[#DDD9D0] bg-white" />
              }
            >
              <AskAiStudio totalMemories={totalMemories} />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
