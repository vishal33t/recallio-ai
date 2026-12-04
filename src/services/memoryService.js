import { prisma } from "@/lib/prisma";
import { attachSignedImageUrls } from "@/lib/storage";
import { cleanupExpiredMemoriesForUser } from "@/services/cleanupService";

/**
 * All of a user's memories, newest first, with signed image URLs.
 * Pass `take` to limit the number returned.
 */
export async function getUserMemories(userId, { take } = {}) {
  try {
    await cleanupExpiredMemoriesForUser(userId);
  } catch (error) {
    console.error("Auto-cleanup skipped:", error?.message);
  }

  const memories = await prisma.screenshot.findMany({
    where: { userId },
    include: { extractedInformation: true },
    orderBy: { createdAt: "desc" },
    ...(take ? { take } : {}),
  });

  return attachSignedImageUrls(memories);
}

/**
 * A user's memories in one category, newest first, with signed image URLs.
 */
export async function getMemoriesByCategory(userId, category) {
  const memories = await prisma.screenshot.findMany({
    where: { userId, category },
    include: { extractedInformation: true },
    orderBy: { createdAt: "desc" },
  });

  return attachSignedImageUrls(memories);
}
