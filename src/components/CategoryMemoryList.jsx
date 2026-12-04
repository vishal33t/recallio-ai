"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Building2,
  Briefcase,
  MapPin,
  CalendarClock,
  FolderOpen,
  Plus,
  ArrowUpRight,
  Image as ImageIcon,
} from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import DeleteMemoryButton from "@/components/DeleteMemoryButton";

const statusStyles = {
  processed: "bg-[#0F766E]/10 text-[#0F766E]",
  processing: "bg-[#B45309]/10 text-[#B45309]",
  uploaded: "bg-[#ECE9E1] text-[#63625C]",
  failed: "bg-[#C8372D]/10 text-[#C8372D]",
};

export default function CategoryMemoryList({
  memories: initialMemories = [],
  title,
  description,
}) {
  const [memories, setMemories] = useState(initialMemories);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD9D0] pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E04F26]">
            COLLECTION · {memories.length} ITEMS
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[#63625C]">{description}</p>
        </div>

        <Link
          href="/dashboard/upload"
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
        >
          <Plus className="h-3.5 w-3.5" />
          CAPTURE MEMORY
        </Link>
      </div>

      {/* Empty State */}
      {memories.length === 0 && (
        <div className="rounded-xl border border-dashed border-[#D5D1C7] bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-[#DDD9D0] bg-[#F4F2ED]">
            <FolderOpen className="h-5 w-5 text-[#E04F26]" />
          </div>

          <h2 className="mt-4 text-base font-semibold text-[#141413]">
            No {title.toLowerCase()} saved yet
          </h2>

          <p className="mx-auto mt-1.5 max-w-md text-xs text-[#63625C]">
            Save a screenshot belonging to this category and {APP_NAME} will
            extract the details and file it here automatically.
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/dashboard/upload"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-4 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
            >
              <Plus className="h-3.5 w-3.5" />
              CAPTURE SCREENSHOT
            </Link>

            <Link
              href="/dashboard"
              className="rounded-md border border-[#DDD9D0] bg-white px-4 py-2 font-mono text-xs font-medium text-[#141413] transition hover:border-[#141413]"
            >
              OVERVIEW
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
                className="group flex flex-col overflow-hidden rounded-xl border border-[#DDD9D0] bg-white transition hover:border-[#141413] hover:shadow-[0_4px_16px_rgba(20,20,19,0.06)]"
              >
                {/* Image */}
                <div className="relative h-44 overflow-hidden border-b border-[#E0DDD4] bg-[#ECE9E1]">
                  {memory.imageUrl ? (
                    <img
                      src={memory.imageUrl}
                      alt={info?.title || memory.fileName}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-[#9A9890]" />
                    </div>
                  )}

                  <div className="absolute left-3 top-3 rounded border border-[#DDD9D0] bg-[#FFFFFF]/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413]">
                    {memory.category || "other"}
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="line-clamp-2 text-sm font-semibold text-[#141413] group-hover:text-[#E04F26]">
                      {info?.title || memory.fileName?.replace(/\.[^.]+$/, "")}
                    </h2>

                    <div className="mt-3 space-y-1.5 text-xs text-[#63625C]">
                      {info?.company && (
                        <p className="flex items-center gap-2">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-[#8E8C84]" />
                          <span className="truncate font-medium text-[#141413]">
                            {info.company}
                          </span>
                        </p>
                      )}

                      {info?.role && (
                        <p className="flex items-center gap-2">
                          <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#8E8C84]" />
                          <span className="truncate">{info.role}</span>
                        </p>
                      )}

                      {info?.location && (
                        <p className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8E8C84]" />
                          <span className="truncate">{info.location}</span>
                        </p>
                      )}

                      {info?.deadline && (
                        <p className="flex items-center gap-2 font-mono text-[11px] text-[#B45309]">
                          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            DUE{" "}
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

                    {info?.skills?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {info.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded bg-[#F4F2ED] px-2 py-0.5 font-mono text-[10px] font-medium text-[#141413]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F4F2ED] pt-3">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${statusClass}`}
                    >
                      {memory.status}
                    </span>

                    <div className="flex items-center gap-2">
                      <DeleteMemoryButton
                        memoryId={memory.id}
                        compact
                        onDeleted={(deletedId) =>
                          setMemories((prev) =>
                            prev.filter((item) => item.id !== deletedId)
                          )
                        }
                      />
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#141413] group-hover:text-[#E04F26]">
                        INSPECT
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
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
