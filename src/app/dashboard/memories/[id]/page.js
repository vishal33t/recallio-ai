import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Image as ImageIcon } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { attachSignedImageUrls } from "@/lib/storage";
import { getUserRetentionSettings } from "@/services/cleanupService";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import CreateReminderButton from "@/components/CreateReminderButton";
import EditMemoryInfo from "@/components/EditMemoryInfo";
import CopyTextButton from "@/components/CopyTextButton";
import DeleteMemoryButton from "@/components/DeleteMemoryButton";
import AutoDeleteControl from "@/components/AutoDeleteControl";

function formatDetailLabel(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

export default async function MemoryDetailsPage({ params }) {
  const session = await auth();
  if (!session?.user?.id) notFound();

  const { id } = await params;

  const [rawMemory, retention] = await Promise.all([
    prisma.screenshot.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        extractedInformation: true,
        reminders: {
          orderBy: { remindAt: "asc" },
        },
      },
    }),
    getUserRetentionSettings(session.user.id),
  ]);

  if (!rawMemory) notFound();

  const [memory] = await attachSignedImageUrls([rawMemory]);
  const info = memory.extractedInformation;
  const hasDeadline = Boolean(info?.deadline);

  const detailEntries =
    info?.details && typeof info.details === "object"
      ? Object.entries(info.details).filter(
          ([, val]) => val !== null && val !== undefined && String(val).trim() !== ""
        )
      : [];

  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Memory Inspector"
          subtitle={info?.title || memory.fileName}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-5xl">
            {/* Top Action Bar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/dashboard/memories"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#63625C] transition hover:text-[#E04F26]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                BACK TO VAULT
              </Link>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded border border-[#DDD9D0] bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#63625C]">
                  {hasDeadline ? "DEADLINE MEMORY" : "NO DEADLINE · MANUAL DELETE"}
                </span>
                <DeleteMemoryButton memoryId={memory.id} />
              </div>
            </div>

            <div className="mb-5">
              <AutoDeleteControl
                compact
                initialEnabled={retention.autoDeleteExpired}
                initialDays={retention.autoDeleteDays}
              />
            </div>

            {/* Main Card */}
            <div className="overflow-hidden rounded-xl border border-[#DDD9D0] bg-white shadow-xs">
              {/* Image */}
              <div className="border-b border-[#E0DDD4] bg-[#ECE9E1] p-4">
                {memory.imageUrl ? (
                  <img
                    src={memory.imageUrl}
                    alt={info?.title || "Saved memory"}
                    className="mx-auto max-h-[540px] max-w-full rounded-lg border border-[#DDD9D0] object-contain shadow-xs"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center">
                    <ImageIcon className="h-10 w-10 text-[#9A9890]" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6 md:p-8">
                {/* Header */}
                <div className="mb-8 border-b border-[#F4F2ED] pb-6">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {memory.category && (
                      <span className="rounded border border-[#E0DDD4] bg-[#F4F2ED] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413]">
                        {memory.category}
                      </span>
                    )}

                    <span className="rounded bg-[#0F766E]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0F766E]">
                      {memory.status}
                    </span>

                    <span className="font-mono text-[11px] text-[#8E8C84]">
                      CAPTURED{" "}
                      {new Date(memory.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
                    {info?.title || "Untitled Memory"}
                  </h1>
                </div>

                {/* Summary */}
                {info?.summary && (
                  <section className="mb-8">
                    <h2 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#63625C]">
                      AI Summary
                    </h2>
                    <p className="text-sm leading-7 text-[#141413]">
                      {info.summary}
                    </p>
                  </section>
                )}

                {/* Information Grid */}
                <section className="mb-8">
                  <h2 className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#63625C]">
                    Structured Fields
                  </h2>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <InfoCard label="Company" value={info?.company} />
                    <InfoCard label="Role" value={info?.role} />
                    <InfoCard
                      label="Deadline"
                      value={
                        info?.deadline
                          ? new Intl.DateTimeFormat("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              timeZone: "UTC",
                            }).format(new Date(info.deadline))
                          : null
                      }
                    />
                    <InfoCard label="Location" value={info?.location} />

                    {detailEntries.map(([key, value]) => (
                      <InfoCard
                        key={key}
                        label={formatDetailLabel(key)}
                        value={String(value)}
                        isUrl={
                          key.toLowerCase().includes("url") ||
                          key.toLowerCase().includes("link")
                        }
                      />
                    ))}
                  </div>
                </section>

                {/* Skills */}
                {info?.skills?.length > 0 && (
                  <section className="mb-8">
                    <h2 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#63625C]">
                      Skills &amp; Keywords
                    </h2>

                    <div className="flex flex-wrap gap-2">
                      {info.skills.map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-md border border-[#E0DDD4] bg-[#F4F2ED] px-2.5 py-1 font-mono text-xs font-medium text-[#141413]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {/* Edit Memory Info */}
                <div className="mb-8">
                  <EditMemoryInfo
                    screenshotId={memory.id}
                    initialCategory={memory.category}
                    initialInfo={
                      info
                        ? {
                            title: info.title,
                            summary: info.summary,
                            company: info.company,
                            role: info.role,
                            location: info.location,
                            deadline: info.deadline
                              ? info.deadline.toISOString()
                              : null,
                            skills: info.skills || [],
                          }
                        : null
                    }
                  />
                </div>

                {/* Reminders */}
                <section className="mb-8 rounded-xl border border-[#DDD9D0] bg-[#F4F2ED]/50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-[#141413]">
                        Reminders
                      </h2>
                      <p className="mt-0.5 text-xs text-[#63625C]">
                        Automated &amp; manual deadline alerts.
                      </p>
                    </div>
                  </div>

                  {memory.reminders?.length > 0 ? (
                    <div className="mt-4 space-y-2.5">
                      {memory.reminders.map((reminder) => (
                        <div
                          key={reminder.id}
                          className="flex items-center justify-between rounded-lg border border-[#DDD9D0] bg-white p-3.5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-[#141413]">
                                {reminder.title}
                              </p>
                              <span className="rounded bg-[#ECE9E1] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#63625C]">
                                {reminder.type}
                              </span>
                            </div>

                            <p className="mt-1 font-mono text-[11px] text-[#63625C]">
                              {new Date(reminder.remindAt).toLocaleString(
                                "en-IN",
                                {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                }
                              )}
                            </p>
                          </div>

                          <span
                            className={`font-mono text-[10px] font-semibold uppercase ${
                              reminder.completed
                                ? "text-[#8E8C84]"
                                : "text-[#0F766E]"
                            }`}
                          >
                            {reminder.completed ? "COMPLETED" : "UPCOMING"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4">
                      <p className="mb-3 text-xs text-[#63625C]">
                        No reminder scheduled for this memory.
                      </p>
                      <CreateReminderButton
                        screenshotId={memory.id}
                        defaultTitle={
                          memory.extractedInformation?.title || memory.fileName
                        }
                      />
                    </div>
                  )}
                </section>

                {/* OCR Text */}
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#63625C]">
                      Raw Extracted Text
                    </h2>
                    <CopyTextButton
                      text={memory.extractedText}
                      label="Copy text"
                    />
                  </div>

                  <div className="rounded-lg border border-[#E0DDD4] bg-[#F4F2ED]/60 p-4">
                    <p className="whitespace-pre-wrap font-mono text-xs leading-6 text-[#63625C]">
                      {memory.extractedText || "No text extracted."}
                    </p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function InfoCard({ label, value, isUrl = false }) {
  const showLink =
    isUrl &&
    value &&
    (value.startsWith("http://") || value.startsWith("https://"));

  return (
    <div className="rounded-lg border border-[#E0DDD4] bg-[#F4F2ED]/40 p-3.5">
      <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8E8C84]">
        {label}
      </p>

      {showLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 break-all text-sm font-medium text-[#E04F26] hover:underline"
        >
          {value}
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      ) : (
        <p className="text-sm font-medium text-[#141413]">
          {value || "Not available"}
        </p>
      )}
    </div>
  );
}
