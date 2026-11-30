"use client";

import Link from "next/link";
import {
  Building2,
  Briefcase,
  MapPin,
  CalendarClock,
  FolderOpen,
  Upload,
  ArrowRight,
  Image as ImageIcon,
} from "lucide-react";
import { APP_NAME } from "@/lib/brand";

const statusStyles = {
  processed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  processing: "bg-amber-50 text-amber-700 ring-amber-200",
  uploaded: "bg-gray-100 text-gray-600 ring-gray-200",
  failed: "bg-red-50 text-red-700 ring-red-200",
};

export default function CategoryMemoryList({
  memories = [],
  title,
  description,
}) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>

        <Link
          href="/dashboard/upload"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Upload className="h-4 w-4" />
          Upload Screenshot
        </Link>
      </div>

      {/* Empty State */}
      {memories.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50">
            <FolderOpen className="h-7 w-7 text-indigo-500" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No {title.toLowerCase()} saved yet
          </h2>

          <p className="mx-auto mt-1.5 max-w-md text-sm text-gray-500">
            Save a screenshot belonging to this category and {APP_NAME} will
            extract the details and organize it here automatically.
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/dashboard/upload"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Upload className="h-4 w-4" />
              Upload Screenshot
            </Link>

            <Link
              href="/dashboard"
              className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* Memory Grid */}
      {memories.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {memories.map((memory) => {
            const info = memory.extractedInformation;
            const statusClass =
              statusStyles[memory.status] || statusStyles.uploaded;

            return (
              <Link
                key={memory.id}
                href={`/dashboard/memories/${memory.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                {/* Image */}
                <div className="relative h-44 overflow-hidden bg-gray-100">
                  {memory.imageUrl ? (
                    <img
                      src={memory.imageUrl}
                      alt={info?.title || memory.fileName}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon className="h-10 w-10 text-gray-300" />
                    </div>
                  )}

                  {/* Category */}
                  <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold capitalize text-gray-800 shadow-xs backdrop-blur">
                    {memory.category || "other"}
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="line-clamp-2 text-base font-semibold text-gray-900 group-hover:text-indigo-700">
                      {info?.title || memory.fileName?.replace(/\.[^.]+$/, "")}
                    </h2>

                    <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                      {info?.company && (
                        <p className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 shrink-0 text-gray-400" />
                          <span className="truncate font-medium">
                            {info.company}
                          </span>
                        </p>
                      )}

                      {info?.role && (
                        <p className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 shrink-0 text-gray-400" />
                          <span className="truncate">{info.role}</span>
                        </p>
                      )}

                      {info?.location && (
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                          <span className="truncate">{info.location}</span>
                        </p>
                      )}

                      {info?.deadline && (
                        <p className="flex items-center gap-2 text-amber-700">
                          <CalendarClock className="h-4 w-4 shrink-0 text-amber-500" />
                          <span>
                            Deadline:{" "}
                            {new Date(info.deadline).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Skills */}
                    {info?.skills?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {info.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${statusClass}`}
                    >
                      {memory.status}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 transition group-hover:translate-x-0.5">
                      View memory
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
