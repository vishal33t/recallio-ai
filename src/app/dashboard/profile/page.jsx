import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getUserRetentionSettings } from "@/services/cleanupService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import ProfileForm from "@/components/ProfileForm";
import AutoDeleteControl from "@/components/AutoDeleteControl";
import { APP_NAME } from "@/lib/brand";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, retention] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, createdAt: true },
    }),
    getUserRetentionSettings(session.user.id),
  ]);

  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-[#F4F2ED] text-[#141413]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Profile & Storage"
          subtitle={`Manage your ${APP_NAME} workspace account & retention`}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            <AutoDeleteControl
              initialEnabled={retention.autoDeleteExpired}
              initialDays={retention.autoDeleteDays}
            />

            <ProfileForm
              initialName={user.name || ""}
              email={user.email}
              createdAt={user.createdAt.toISOString()}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
