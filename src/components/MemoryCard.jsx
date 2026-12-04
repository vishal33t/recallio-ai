import Link from "next/link";
import { Image as ImageIcon, CalendarClock, ArrowUpRight } from "lucide-react";

const STATUS_BADGE = {
  processed: { label: "INDEXED", cls: "text-[#0F766E] bg-[#0F766E]/10" },
  processing: { label: "PARSING", cls: "text-[#B45309] bg-[#B45309]/10" },
  uploaded: { label: "QUEUED", cls: "text-[#63625C] bg-[#ECE9E1]" },
  failed: { label: "FAILED", cls: "text-[#C8372D] bg-[#C8372D]/10" },
};

export default function MemoryCard({ memory }) {
  const info = memory.extractedInformation;
  const title =
    info?.title ||
    memory.fileName?.replace(/\.[^.]+$/, "") ||
    "Untitled Memory";

  const excerpt =
    info?.summary ||
    memory.extractedText?.slice(0, 120) ||
    null;

  const category = (memory.category || "other").toUpperCase();
  const status = STATUS_BADGE[memory.status] || STATUS_BADGE.uploaded;
  const skills = Array.isArray(info?.skills) ? info.skills.slice(0, 3) : [];

  return (
    <Link
      href={`/dashboard/memories/${memory.id}`}
      className="group flex overflow-hidden rounded-xl border border-[#DDD9D0] bg-white transition hover:border-[#141413] hover:shadow-[0_4px_16px_rgba(20,20,19,0.06)]"
    >
      {/* Thumbnail */}
      <div className="relative w-28 shrink-0 overflow-hidden border-r border-[#E0DDD4] bg-[#ECE9E1] sm:w-36">
        {memory.imageUrl ? (
          <img
            src={memory.imageUrl}
            alt={title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full min-h-[8rem] items-center justify-center">
            <ImageIcon className="h-7 w-7 text-[#9A9890]" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="rounded border border-[#E0DDD4] bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#141413]">
                {category}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${status.cls}`}
              >
                {status.label}
              </span>
            </div>

            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9A9890] transition group-hover:text-[#E04F26]" />
          </div>

          <h3 className="mt-2 line-clamp-1 text-sm font-semibold text-[#141413] group-hover:text-[#E04F26]">
            {title}
          </h3>

          {(info?.company || info?.role) && (
            <p className="mt-0.5 truncate text-xs font-medium text-[#63625C]">
              {[info.company, info.role].filter(Boolean).join(" · ")}
            </p>
          )}

          {excerpt && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#63625C]">
              {excerpt}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F2ED] pt-2.5">
          <div className="flex flex-wrap gap-1">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded bg-[#F4F2ED] px-1.5 py-0.5 font-mono text-[10px] text-[#63625C]"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] text-[#8E8C84]">
            {info?.deadline && (
              <span className="inline-flex items-center gap-1 text-[#B45309]">
                <CalendarClock className="h-3 w-3" />
                {new Date(info.deadline).toISOString().slice(0, 10)}
              </span>
            )}
            <span>
              {new Date(memory.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
