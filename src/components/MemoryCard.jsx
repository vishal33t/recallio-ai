import Link from "next/link";
import { Image as ImageIcon, Clock, Tag } from "lucide-react";

const categoryColors = {
  job: "bg-blue-50 text-blue-700 ring-blue-100",
  internship: "bg-violet-50 text-violet-700 ring-violet-100",
  course: "bg-amber-50 text-amber-700 ring-amber-100",
  product: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  event: "bg-rose-50 text-rose-700 ring-rose-100",
  other: "bg-gray-50 text-gray-700 ring-gray-100",
};

const statusDot = {
  processed: "bg-emerald-400",
  processing: "bg-amber-400 animate-pulse",
  uploaded: "bg-gray-300",
  failed: "bg-red-400",
};

export default function MemoryCard({ memory }) {
  // Prefer extracted title, fall back to filename without extension
  const title =
    memory.extractedInformation?.title ||
    memory.fileName?.replace(/\.[^.]+$/, "") ||
    "Untitled Memory";

  const excerpt =
    memory.extractedInformation?.summary ||
    memory.extractedInformation?.extractedText?.slice(0, 120) ||
    memory.extractedText?.slice(0, 120) ||
    null;

  const category = memory.category?.toLowerCase();
  const categoryStyle = categoryColors[category] || categoryColors.other;
  const dot = statusDot[memory.status] || "bg-gray-300";

  return (
    <Link
      href={`/dashboard/memories/${memory.id}`}
      className="group flex overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      {/* Thumbnail */}
      <div className="relative h-auto w-28 shrink-0 overflow-hidden bg-gray-50 sm:w-32">
        {memory.imageUrl ? (
          <img
            src={memory.imageUrl}
            alt={title}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full min-h-[7rem] items-center justify-center">
            <ImageIcon className="h-8 w-8 text-gray-300" />
          </div>
        )}

        {/* Status dot */}
        <span
          className={`absolute right-2 top-2 h-2.5 w-2.5 rounded-full ring-2 ring-white ${dot}`}
          title={memory.status}
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {/* Category badge */}
          {category && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${categoryStyle}`}
            >
              <Tag className="h-2.5 w-2.5" />
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </span>
          )}

          <h3 className="mt-1.5 line-clamp-1 font-semibold text-gray-900 group-hover:text-indigo-700">
            {title}
          </h3>

          {excerpt && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-500">
              {excerpt}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
          <Clock className="h-3 w-3" />
          {new Date(memory.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </div>
      </div>
    </Link>
  );
}
