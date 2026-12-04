import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import ProfileForm from "@/components/ProfileForm";
import { APP_NAME } from "@/lib/brand";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, createdAt: true },
  });

  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-[#F4F2ED] text-[#141413]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Profile"
          subtitle={`Manage your ${APP_NAME} workspace account`}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-3xl">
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
