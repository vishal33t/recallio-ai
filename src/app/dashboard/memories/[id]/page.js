import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Image as ImageIcon } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { attachSignedImageUrls } from "@/lib/storage";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import CreateReminderButton from "@/components/CreateReminderButton";
import EditMemoryInfo from "@/components/EditMemoryInfo";
import CopyTextButton from "@/components/CopyTextButton";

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

  const rawMemory = await prisma.screenshot.findFirst({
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
  });

  if (!rawMemory) notFound();

  const [memory] = await attachSignedImageUrls([rawMemory]);
  const info = memory.extractedInformation;

  const detailEntries =
    info?.details && typeof info.details === "object"
      ? Object.entries(info.details).filter(
          ([, val]) => val !== null && val !== undefined && String(val).trim() !== ""
        )
      : [];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-64">
        <DashboardHeader
          title="Memory Details"
          subtitle={info?.title || memory.fileName}
        />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-5xl">
            {/* Back Button */}
            <Link
              href="/dashboard/memories"
              className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Memories
            </Link>

            {/* Main Card */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              {/* Image */}
              <div className="border-b border-gray-200 bg-gray-100">
                {memory.imageUrl ? (
                  <img
                    src={memory.imageUrl}
                    alt={info?.title || "Saved memory"}
                    className="mx-auto max-h-[560px] max-w-full object-contain"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center">
                    <ImageIcon className="h-12 w-12 text-gray-300" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6 md:p-8">
                {/* Header */}
                <div className="mb-8">
                  <div className="mb-3 flex flex-wrap items-center gap-2.5">
                    {memory.category && (
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700 ring-1 ring-inset ring-indigo-200">
                        {memory.category}
                      </span>
                    )}

                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-600">
                      {memory.status}
                    </span>

                    <span className="text-xs text-gray-400">
                      Saved{" "}
                      {new Date(memory.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                    {info?.title || "Untitled Memory"}
                  </h1>
                </div>

                {/* Summary */}
                {info?.summary && (
                  <section className="mb-8">
                    <h2 className="mb-2 text-base font-semibold text-gray-900">
                      Summary
                    </h2>
                    <p className="leading-7 text-gray-600">{info.summary}</p>
                  </section>
                )}

                {/* Information Grid */}
                <section className="mb-8">
                  <h2 className="mb-4 text-base font-semibold text-gray-900">
                    Extracted Information
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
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
                    <h2 className="mb-3 text-base font-semibold text-gray-900">
                      Skills &amp; Tags
                    </h2>

                    <div className="flex flex-wrap gap-2">
                      {info.skills.map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700"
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
                <section className="mb-8 rounded-2xl border border-gray-200 bg-gray-50/50 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-gray-900">
                        Reminders
                      </h2>
                      <p className="mt-0.5 text-sm text-gray-500">
                        Stay on top of this memory.
                      </p>
                    </div>
                  </div>

                  {memory.reminders?.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {memory.reminders.map((reminder) => (
                        <div
                          key={reminder.id}
                          className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-gray-900">
                                {reminder.title}
                              </p>
                              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                                {reminder.type === "automatic"
                                  ? "Automatic"
                                  : "Manual"}
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-gray-500">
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
                            className={`text-xs font-semibold ${
                              reminder.completed
                                ? "text-gray-400"
                                : "text-emerald-600"
                            }`}
                          >
                            {reminder.completed ? "Completed" : "Upcoming"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4">
                      <p className="mb-4 text-sm text-gray-500">
                        No reminder has been created for this memory.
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
                    <h2 className="text-base font-semibold text-gray-900">
                      Extracted Text
                    </h2>
                    <CopyTextButton
                      text={memory.extractedText}
                      label="Copy text"
                    />
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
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
    isUrl && value && (value.startsWith("http://") || value.startsWith("https://"));

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/40 p-4">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      {showLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 break-all font-medium text-indigo-600 hover:underline"
        >
          {value}
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      ) : (
        <p className="font-medium text-gray-900">
          {value || "Not available"}
        </p>
      )}
    </div>
  );
}
