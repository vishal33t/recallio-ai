"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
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

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const renderGroup = (label, items) => (
    <div className="mb-4">
      <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E8C84]">
        {label}
      </p>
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
            onClick={() => setOpen(false)}
            className={`mb-0.5 flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium ${
              isActive
                ? "bg-white text-[#141413] ring-1 ring-[#DDD9D0]"
                : "text-[#575650] hover:bg-[#E4E1D8]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon
                className={`h-4 w-4 ${
                  isActive ? "text-[#E04F26]" : "text-[#7A7870]"
                }`}
              />
              {item.name}
            </span>
            {item.badge && (
              <span className="rounded bg-[#E04F26]/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#E04F26]">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center rounded-md border border-[#DDD9D0] bg-white p-1.5 text-[#141413] transition hover:bg-[#ECE9E1] md:hidden"
        aria-label="Open navigation menu"
      >
        <Menu className="h-4 w-4" />
      </button>

      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[70] md:hidden">
            <div
              className="fixed inset-0 bg-[#141413]/50 backdrop-blur-xs"
              onClick={() => setOpen(false)}
            />

            <aside className="fixed inset-y-0 left-0 flex w-64 flex-col border-r border-[#DDD9D0] bg-[#ECE9E1] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#DDD9D0] px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <BrandMark size={22} />
                  <span className="text-[15px] font-bold tracking-tight text-[#141413]">
                    {APP_NAME}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded p-1 text-[#63625C] hover:bg-[#E2DFD6] hover:text-[#141413]"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-3 pt-4 pb-2">
                <Link
                  href="/dashboard/upload"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#141413] px-3 py-2.5 text-xs font-semibold tracking-wide text-[#F4F2ED]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  CAPTURE MEMORY
                </Link>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-3">
                {renderGroup("Workspace", workspaceItems)}
                {renderGroup("Collections", collectionItems)}
              </nav>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
