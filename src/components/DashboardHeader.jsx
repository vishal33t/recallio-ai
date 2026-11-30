import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import NotificationBell from "@/components/NotificationBell";
import ProfileMenu from "@/components/ProfileMenu";
import MobileNav from "@/components/MobileNav";

export default async function DashboardHeader({ title, subtitle }) {
  const session = await auth();

  let userName = session?.user?.name || "User";

  if (!session?.user?.name && session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true },
    });
    if (user?.name) userName = user.name;
  }

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/80 px-4 py-3.5 backdrop-blur sm:px-6">
      {/* Left: Mobile hamburger + Title section */}
      <div className="flex items-center gap-3">
        <MobileNav />
        <div>
          {title && (
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          )}
          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Action items */}
      <div className="flex items-center gap-3">
        <NotificationBell />
        <ProfileMenu userName={userName} initials={initials || "U"} />
      </div>
    </header>
  );
}
