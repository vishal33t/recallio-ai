"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Sparkles,
  BarChart3,
  Layers,
  BellRing,
  Briefcase,
  GraduationCap,
  BookOpen,
  ShoppingBag,
  CalendarDays,
  FolderClosed,
  Plus,
} from "lucide-react";
import { workspaceItems, collectionItems } from "@/lib/navigation";
import { APP_NAME } from "@/lib/brand";
import BrandMark from "@/components/BrandMark";

const iconMap = {
  LayoutGrid,
  Sparkles,
  BarChart3,
  Layers,
  BellRing,
  Briefcase,
  GraduationCap,
  BookOpen,
  ShoppingBag,
  CalendarDays,
  FolderClosed,
};

function NavSection({ label, items, pathname }) {
  return (
    <div className="mb-5">
      <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8C84]">
        {label}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = iconMap[item.icon] || FolderClosed;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group relative flex items-center justify-between rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#FFFFFF] text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.06)] ring-1 ring-[#DDD9D0]"
                  : "text-[#575650] hover:bg-[#E4E1D8] hover:text-[#141413]"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#E04F26]" />
              )}

              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? "text-[#E04F26]"
                      : "text-[#7A7870] group-hover:text-[#141413]"
                  }`}
                />
                <span>{item.name}</span>
              </span>

              {item.badge && (
                <span className="rounded bg-[#E04F26]/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#E04F26]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col border-r border-[#DDD9D0] bg-[#ECE9E1] md:flex">
      {/* Brand Header */}
      <Link
        href="/dashboard"
        className="flex items-center justify-between border-b border-[#DDD9D0] px-4 py-3.5 transition hover:bg-[#E5E2D9]/60"
      >
        <div className="flex items-center gap-2.5">
          <BrandMark size={24} />
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-bold tracking-[-0.02em] text-[#141413]">
              {APP_NAME}
            </span>
            <span className="font-mono text-[10px] text-[#8E8C84]">OS</span>
          </div>
        </div>
        <span className="h-2 w-2 rounded-full bg-[#0F766E]" title="AI Engine Ready" />
      </Link>

      {/* Capture CTA */}
      <div className="px-3 pt-4 pb-2">
        <Link
          href="/dashboard/upload"
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[#141413] px-3 py-2.5 text-xs font-semibold tracking-wide text-[#F4F2ED] shadow-xs transition hover:bg-[#E04F26]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          CAPTURE MEMORY
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <NavSection label="Workspace" items={workspaceItems} pathname={pathname} />
        <NavSection label="Collections" items={collectionItems} pathname={pathname} />
      </nav>

      {/* Footer Status */}
      <div className="border-t border-[#DDD9D0] px-4 py-3">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#63625C]">
          <span>PGVECTOR + GEMINI</span>
          <span className="text-[#0F766E]">● ONLINE</span>
        </div>
      </div>
    </aside>
  );
}
