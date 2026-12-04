import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";
import { STORAGE_BUCKET } from "@/lib/storage";

export const ALLOWED_RETENTION_DAYS = [7, 30, 90, 180];
const DAY_MS = 24 * 60 * 60 * 1000;

export const RETENTION_OPTIONS = [
  {
    value: 7,
    label: "1 Week after deadline",
    shortLabel: "1W after deadline",
    description: "Deletes deadline memories 7 days past due date (non-deadline kept).",
  },
  {
    value: 30,
    label: "1 Month",
    shortLabel: "1 Month",
    description: "Deletes expired deadline & non-deadline images after 30 days.",
  },
  {
    value: 90,
    label: "3 Months",
    shortLabel: "3 Months",
    description: "Deletes expired deadline & non-deadline images after 90 days.",
  },
  {
    value: 180,
    label: "6 Months",
    shortLabel: "6 Months",
    description: "Deletes expired deadline & non-deadline images after 180 days.",
  },
];

export function normalizeRetentionDays(days) {
  const num = Number(days);
  return ALLOWED_RETENTION_DAYS.includes(num) ? num : 30;
}

/**
 * Read a user's auto-delete settings directly via SQL so it stays safe even if
 * a running dev server holds a file lock on Prisma's generated query engine.
 */
export async function getUserRetentionSettings(userId) {
  const rows = await prisma.$queryRaw`
    SELECT "autoDeleteExpired", "autoDeleteDays"
    FROM "User"
    WHERE "id" = ${userId}
    LIMIT 1
  `;

  const row = rows?.[0];
  return {
    autoDeleteExpired: Boolean(row?.autoDeleteExpired),
    autoDeleteDays: normalizeRetentionDays(row?.autoDeleteDays ?? 30),
  };
}

export async function updateUserRetentionSettings(
  userId,
  { autoDeleteExpired, autoDeleteDays }
) {
  const current = await getUserRetentionSettings(userId);
  const nextEnabled =
    typeof autoDeleteExpired === "boolean"
      ? autoDeleteExpired
      : current.autoDeleteExpired;
  const nextDays =
    autoDeleteDays !== undefined
      ? normalizeRetentionDays(autoDeleteDays)
      : current.autoDeleteDays;

  await prisma.$executeRaw`
    UPDATE "User"
    SET "autoDeleteExpired" = ${nextEnabled},
        "autoDeleteDays" = ${nextDays}
    WHERE "id" = ${userId}
  `;

  return {
    autoDeleteExpired: nextEnabled,
    autoDeleteDays: nextDays,
  };
}

/**
 * Delete memories per user policy:
 * - 7 days: deletes memories whose deadline passed > 7 days ago.
 * - 30 / 90 / 180 days: deletes deadline memories past N days of deadline AND
 *   non-deadline memories older than N days from upload date (frees storage).
 */
export async function cleanupExpiredMemoriesForUser(userId) {
  const settings = await getUserRetentionSettings(userId);
  if (!settings.autoDeleteExpired) {
    return { enabled: false, days: settings.autoDeleteDays, deletedCount: 0 };
  }

  const cutoff = new Date(Date.now() - settings.autoDeleteDays * DAY_MS);

  const orFilters = [
    {
      extractedInformation: {
        is: {
          deadline: {
            not: null,
            lt: cutoff,
          },
        },
      },
    },
  ];

  // For 1 month (30d), 3 months (90d), and 6 months (180d), also clean up
  // non-deadline memories older than the retention period to free storage.
  if (settings.autoDeleteDays >= 30) {
    orFilters.push({
      AND: [
        {
          OR: [
            { extractedInformation: { is: null } },
            { extractedInformation: { is: { deadline: null } } },
          ],
        },
        {
          createdAt: { lt: cutoff },
        },
      ],
    });
  }

  const expired = await prisma.screenshot.findMany({
    where: {
      userId,
      OR: orFilters,
    },
    select: {
      id: true,
      fileName: true,
    },
  });

  if (expired.length === 0) {
    return { enabled: true, days: settings.autoDeleteDays, deletedCount: 0 };
  }

  const filePaths = expired.map((m) => m.fileName).filter(Boolean);
  if (filePaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(filePaths);
    if (storageError) {
      console.error(
        "Auto-delete storage cleanup warning:",
        storageError.message
      );
    }
  }

  const ids = expired.map((m) => m.id);
  const deleted = await prisma.screenshot.deleteMany({
    where: {
      id: { in: ids },
      userId,
    },
  });

  return {
    enabled: true,
    days: settings.autoDeleteDays,
    deletedCount: deleted.count,
  };
}

/**
 * Run expired memory cleanup for every user who enabled auto-delete.
 */
export async function cleanupAllExpiredMemories() {
  const users = await prisma.$queryRaw`
    SELECT "id"
    FROM "User"
    WHERE "autoDeleteExpired" = true
  `;

  let totalDeleted = 0;
  for (const user of users) {
    try {
      const res = await cleanupExpiredMemoriesForUser(user.id);
      totalDeleted += res.deletedCount;
    } catch (error) {
      console.error(
        `Auto-delete cleanup failed for user ${user.id}:`,
        error.message
      );
    }
  }

  return {
    usersChecked: users.length,
    deletedCount: totalDeleted,
  };
}
