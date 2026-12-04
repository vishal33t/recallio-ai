"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  async function handleLogout() {
    await signOut({ callbackUrl: "/login" });
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-[#C8372D] transition hover:bg-[#C8372D]/10"
    >
      <LogOut className="h-3.5 w-3.5" />
      Sign out
    </button>
  );
}
