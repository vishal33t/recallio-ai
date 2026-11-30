"use client";

import { useState } from "react";
import Link from "next/link";
import { User, LogOut, Settings } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import LogoutButton from "@/components/LogoutButton";

export default function ProfileMenu({ userName, initials }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      {/* Avatar */}
      <button
        onClick={() => setOpen(!open)}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 ring-2 ring-transparent transition hover:ring-indigo-300"
        aria-label="Open profile menu"
      >
        {initials}
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-10 z-50 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
            {/* User information */}
            <div className="border-b border-gray-100 px-4 py-3">
              <p className="truncate text-sm font-semibold text-gray-900">
                {userName}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {APP_NAME} Account
              </p>
            </div>

            {/* Actions */}
            <div className="p-1.5">
              <Link
                href="/dashboard/profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
              >
                <User className="h-4 w-4 text-gray-400" />
                Profile
              </Link>

              <div className="mt-1 border-t border-gray-100 pt-1">
                <LogoutButton />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
