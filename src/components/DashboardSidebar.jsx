"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Brain,
  Briefcase,
  GraduationCap,
  BookOpen,
  ShoppingBag,
  CalendarDays,
  Bell,
  Package,
  Upload,
  Zap,
} from "lucide-react";
import { navigationItems } from "@/lib/navigation";
import { APP_NAME } from "@/lib/brand";

const iconMap = {
  LayoutDashboard,
  Brain,
  Briefcase,
  GraduationCap,
  BookOpen,
  ShoppingBag,
  CalendarDays,
  Bell,
  Package,
};

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-gray-200 bg-white md:flex">
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b border-gray-100 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
          <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-bold tracking-tight text-gray-900">
          {APP_NAME}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
          Navigation
        </p>

        {navigationItems.map((item) => {
          const Icon = iconMap[item.icon] || Package;

          // Active: exact match for dashboard, startsWith for others
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-indigo-600" : "text-gray-400"
                }`}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Upload CTA */}
      <div className="border-t border-gray-100 p-4">
        <Link
          href="/dashboard/upload"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
        >
          <Upload className="h-4 w-4" />
          Upload Screenshot
        </Link>
      </div>
    </aside>
  );
}
