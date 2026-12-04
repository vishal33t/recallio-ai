"use client";

import { useState } from "react";
import Link from "next/link";
import { User, BarChart3 } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import LogoutButton from "@/components/LogoutButton";

export default function ProfileMenu({ userName, initials }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-[#141413] bg-[#141413] font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26] hover:border-[#E04F26]"
        aria-label="Open profile menu"
      >
        {initials}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-10 z-50 w-56 overflow-hidden rounded-xl border border-[#DDD9D0] bg-white shadow-xl">
            <div className="border-b border-[#E0DDD4] px-4 py-3">
              <p className="truncate text-sm font-semibold text-[#141413]">
                {userName}
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#63625C]">
                {APP_NAME} Workspace
              </p>
            </div>

            <div className="p-1.5">
              <Link
                href="/dashboard/profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-[#141413] transition hover:bg-[#F4F2ED]"
              >
                <User className="h-3.5 w-3.5 text-[#63625C]" />
                Account &amp; Profile
              </Link>

              <Link
                href="/dashboard/analytics"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-[#141413] transition hover:bg-[#F4F2ED]"
              >
                <BarChart3 className="h-3.5 w-3.5 text-[#63625C]" />
                Analytics Hub
              </Link>

              <div className="mt-1 border-t border-[#E0DDD4] pt-1">
                <LogoutButton />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
