import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import ReminderList from "@/components/ReminderList.jsx";

export default async function RemindersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const reminders = await prisma.reminder.findMany({
    where: { userId: session.user.id },
    include: {
      screenshot: {
        include: { extractedInformation: true },
      },
    },
    orderBy: { remindAt: "asc" },
  });

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Reminders"
          subtitle="Scheduled email & WhatsApp deadline alerts"
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-5xl">
            <ReminderList
              initialReminders={JSON.parse(JSON.stringify(reminders))}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
