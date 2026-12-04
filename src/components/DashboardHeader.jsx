import Link from "next/link";
import { Plus } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import NotificationBell from "@/components/NotificationBell";
import ProfileMenu from "@/components/ProfileMenu";
import MobileNav from "@/components/MobileNav";
import CommandPalette from "@/components/CommandPalette";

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
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#DDD9D0] bg-[#F4F2ED]/90 px-4 py-3 backdrop-blur-md sm:px-6">
      {/* Left: Mobile nav + Context Title */}
      <div className="flex min-w-0 items-center gap-3">
        <MobileNav />
        <div className="min-w-0">
          {title ? (
            <h2 className="truncate text-sm font-semibold tracking-[-0.01em] text-[#141413] sm:text-base">
              {title}
            </h2>
          ) : (
            <span className="font-mono text-xs uppercase tracking-wider text-[#63625C]">
              Workspace
            </span>
          )}
          {subtitle && (
            <p className="hidden truncate text-xs text-[#63625C] sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Center: Global Command Palette */}
      <div className="hidden flex-1 justify-center md:flex">
        <CommandPalette />
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2.5">
        <div className="md:hidden">
          <CommandPalette />
        </div>
        <Link
          href="/dashboard/upload"
          className="hidden items-center gap-1.5 rounded-md border border-[#DDD9D0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141413] transition hover:border-[#141413] sm:inline-flex"
        >
          <Plus className="h-3.5 w-3.5 text-[#E04F26]" />
          Capture
        </Link>
        <NotificationBell />
        <ProfileMenu userName={userName} initials={initials || "U"} />
      </div>
    </header>
  );
}
