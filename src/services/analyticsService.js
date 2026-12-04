import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcDateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

/**
 * Compute analytics in-memory from already-fetched screenshots and reminders
 * so callers like the Dashboard overview avoid duplicate database queries.
 */
export function computeAnalyticsFromData({
  screenshots = [],
  reminders = [],
  embeddedCount = 0,
}) {
  const now = new Date();
  const totalMemories = screenshots.length;
  const processedCount = screenshots.filter(
    (s) => s.status === "processed"
  ).length;
  const processingCount = screenshots.filter(
    (s) => s.status === "processing" || s.status === "uploaded"
  ).length;
  const failedCount = screenshots.filter((s) => s.status === "failed").length;

  // Category distribution
  const categoryMap = new Map();
  for (const s of screenshots) {
    const cat = s.category || "other";
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
  }
  const categories = Array.from(categoryMap.entries())
    .map(([category, count]) => ({
      category,
      count,
      percentage: totalMemories
        ? Math.round((count / totalMemories) * 100)
        : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // 14-day capture timeline
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const timelineBuckets = new Map();
  for (let offset = 13; offset >= 0; offset--) {
    const d = new Date(todayUtc.getTime() - offset * DAY_MS);
    const key = toUtcDateKey(d);
    timelineBuckets.set(key, {
      date: key,
      label: d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      count: 0,
    });
  }
  for (const s of screenshots) {
    const key = toUtcDateKey(s.createdAt);
    if (timelineBuckets.has(key)) {
      timelineBuckets.get(key).count += 1;
    }
  }
  const timeline = Array.from(timelineBuckets.values());

  // Skills & companies aggregation
  const skillMap = new Map();
  const companyMap = new Map();
  const upcomingDeadlines = [];
  let overdueDeadlines = 0;

  for (const s of screenshots) {
    const info = s.extractedInformation;
    if (!info) continue;

    if (Array.isArray(info.skills)) {
      for (const rawSkill of info.skills) {
        const skill = String(rawSkill || "").trim();
        if (!skill) continue;
        const normalized = skill.toLowerCase();
        const prev = skillMap.get(normalized);
        if (prev) {
          prev.count += 1;
        } else {
          skillMap.set(normalized, { name: skill, count: 1 });
        }
      }
    }

    if (info.company) {
      const company = info.company.trim();
      if (company) {
        companyMap.set(company, (companyMap.get(company) || 0) + 1);
      }
    }

    if (info.deadline) {
      const deadlineDate = new Date(info.deadline);
      const diffDays = Math.ceil((deadlineDate.getTime() - now.getTime()) / DAY_MS);
      if (diffDays < 0) {
        overdueDeadlines += 1;
      } else {
        upcomingDeadlines.push({
          id: s.id,
          title: info.title || s.fileName,
          company: info.company || null,
          category: s.category || "other",
          deadline: deadlineDate.toISOString(),
          daysLeft: diffDays,
        });
      }
    }
  }

  upcomingDeadlines.sort((a, b) => a.daysLeft - b.daysLeft);

  const topSkills = Array.from(skillMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const topCompanies = Array.from(companyMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Reminder stats
  const totalReminders = reminders.length;
  const completedReminders = reminders.filter((r) => r.completed).length;
  const autoReminders = reminders.filter((r) => r.type === "automatic").length;
  const upcomingReminders = reminders.filter(
    (r) => !r.completed && new Date(r.remindAt) >= now
  ).length;

  // Exportable flat records
  const exportRows = screenshots.map((s) => ({
    id: s.id,
    title: s.extractedInformation?.title || s.fileName,
    category: s.category || "other",
    status: s.status,
    company: s.extractedInformation?.company || "",
    role: s.extractedInformation?.role || "",
    location: s.extractedInformation?.location || "",
    deadline: s.extractedInformation?.deadline
      ? new Date(s.extractedInformation.deadline).toISOString().slice(0, 10)
      : "",
    skills: (s.extractedInformation?.skills || []).join("; "),
    summary: s.extractedInformation?.summary || "",
    createdAt: new Date(s.createdAt).toISOString(),
  }));

  return {
    summary: {
      totalMemories,
      processedCount,
      processingCount,
      failedCount,
      embeddedCount,
      successRate: totalMemories
        ? Math.round((processedCount / totalMemories) * 100)
        : 0,
      opportunitiesCount: screenshots.filter(
        (s) => s.category === "job" || s.category === "internship"
      ).length,
      urgentDeadlinesCount: upcomingDeadlines.filter((d) => d.daysLeft <= 7)
        .length,
      overdueDeadlines,
    },
    reminders: {
      total: totalReminders,
      completed: completedReminders,
      automatic: autoReminders,
      upcoming: upcomingReminders,
      completionRate: totalReminders
        ? Math.round((completedReminders / totalReminders) * 100)
        : 0,
    },
    categories,
    timeline,
    topSkills,
    topCompanies,
    upcomingDeadlines: upcomingDeadlines.slice(0, 8),
    exportRows,
  };
}

/**
 * Compute comprehensive memory, career-skill, deadline, and AI pipeline
 * analytics for a single user.
 */
export async function getUserAnalytics(userId) {
  const [screenshots, reminders, embeddedRows] = await Promise.all([
    prisma.screenshot.findMany({
      where: { userId },
      include: { extractedInformation: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reminder.findMany({
      where: { userId },
      orderBy: { remindAt: "asc" },
    }),
    prisma.$queryRaw`
      SELECT COUNT(*)::int AS "count"
      FROM "ExtractedInformation" AS e
      INNER JOIN "Screenshot" AS s ON s."id" = e."screenshotId"
      WHERE s."userId" = ${userId}
        AND e."embedding" IS NOT NULL
    `,
  ]);

  return computeAnalyticsFromData({
    screenshots,
    reminders,
    embeddedCount: Number(embeddedRows?.[0]?.count || 0),
  });
}
