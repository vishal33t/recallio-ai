"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Bot, User, Clock } from "lucide-react";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const response = await fetch("/api/notifications");
      if (!response.ok) return;
      const data = await response.json();
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error("Notification loading error:", error);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex h-8 w-8 items-center justify-center rounded-md border border-[#DDD9D0] bg-white text-[#141413] transition hover:border-[#141413]/40"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4 text-[#63625C]" />

        {notifications.length > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E04F26] px-1 font-mono text-[10px] font-bold text-white">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-10 z-50 w-80 overflow-hidden rounded-xl border border-[#DDD9D0] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E0DDD4] px-4 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
                Notifications
              </h3>
              <span className="rounded bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#63625C]">
                {notifications.length}
              </span>
            </div>

            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="mx-auto h-6 w-6 text-[#9A9890]" />
                <p className="mt-2 text-xs text-[#63625C]">
                  All caught up. No upcoming alerts.
                </p>
              </div>
            ) : (
              <div className="max-h-80 divide-y divide-[#E0DDD4] overflow-y-auto">
                {notifications.map((notification) => {
                  const memoryUrl = notification.screenshotId
                    ? `/dashboard/memories/${notification.screenshotId}`
                    : "/dashboard/reminders";

                  return (
                    <Link
                      key={notification.id}
                      href={memoryUrl}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 transition hover:bg-[#F4F2ED]"
                    >
                      <div className="mt-0.5 rounded bg-[#ECE9E1] p-1.5 text-[#141413]">
                        {notification.type === "automatic" ? (
                          <Bot className="h-3.5 w-3.5 text-[#E04F26]" />
                        ) : (
                          <User className="h-3.5 w-3.5 text-[#63625C]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#141413]">
                          {notification.title}
                        </p>
                        {notification.remindAt && (
                          <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-[#63625C]">
                            <Clock className="h-3 w-3" />
                            {new Date(notification.remindAt).toLocaleString(
                              "en-IN",
                              { dateStyle: "medium", timeStyle: "short" }
                            )}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
