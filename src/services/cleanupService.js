import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";
import { STORAGE_BUCKET } from "@/lib/storage";

export const ALLOWED_RETENTION_DAYS = [3, 10, 20, 30];
const DAY_MS = 24 * 60 * 60 * 1000;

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
 * Delete memories whose extracted deadline expired more than `autoDeleteDays` ago.
 * Non-deadline memories (deadline IS NULL) are NEVER auto-deleted.
 */
export async function cleanupExpiredMemoriesForUser(userId) {
  const settings = await getUserRetentionSettings(userId);
  if (!settings.autoDeleteExpired) {
    return { enabled: false, days: settings.autoDeleteDays, deletedCount: 0 };
  }

  const cutoff = new Date(Date.now() - settings.autoDeleteDays * DAY_MS);

  const expired = await prisma.screenshot.findMany({
    where: {
      userId,
      extractedInformation: {
        is: {
          deadline: {
            not: null,
            lt: cutoff,
          },
        },
      },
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
      console.error("Auto-delete storage cleanup warning:", storageError.message);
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
 * Run expired deadline cleanup for every user who enabled auto-delete.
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
      console.error(`Auto-delete cleanup failed for user ${user.id}:`, error.message);
    }
  }

  return {
    usersChecked: users.length,
    deletedCount: totalDeleted,
  };
}
