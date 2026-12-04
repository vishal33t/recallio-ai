import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";
import { analyzeImage, analyzeText } from "@/services/aiService";
import { extractTextFromImage } from "@/services/ocrService";
import { generateEmbedding } from "@/services/embeddingService";
import { saveEmbedding } from "@/services/embeddingDatabaseService";
import {
  createIndiaDeadlineDate,
  createIndiaReminderDate,
  isPlausibleDeadline,
} from "@/lib/dates";

import { STORAGE_BUCKET } from "@/lib/storage";

export { STORAGE_BUCKET };

const MIME_BY_EXTENSION = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

function detectMimeType(fileName, blobType) {
  if (blobType && blobType.startsWith("image/")) return blobType;

  const extension = String(fileName).split(".").pop()?.toLowerCase();
  return MIME_BY_EXTENSION[extension] || "image/png";
}

/**
 * Text used to build the semantic-search embedding for a memory.
 */
export function buildSearchableText(result) {
  return [
    result.category,
    result.title,
    result.summary,
    result.company,
    result.role,
    result.location,
    ...(result.skills || []),
    ...Object.values(result.details || {}),
  ]
    .filter(Boolean)
    .join(" ");
}

function detectFallbackCategory(text) {
  const lower = text.toLowerCase();
  if (/\binternship\b|\bintern\b|\bstipend\b/.test(lower)) return "internship";
  if (/\bhiring\b|\bjob\b|\bapply now\b|\bsalary\b|\bdeveloper\b|\bengineer\b/.test(lower)) return "job";
  if (/\bcourse\b|\bbootcamp\b|\bcurriculum\b|\bcertificate\b|\benroll\b/.test(lower)) return "course";
  if (/\bevent\b|\bwebinar\b|\bworkshop\b|\bhackathon\b|\bconference\b/.test(lower)) return "event";
  if (/\bprice\b|\bdiscount\b|\bbuy\b|\bshop\b/.test(lower)) return "product";
  return "other";
}

function buildFallbackExtraction(text) {
  const cleanLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);
  const title = cleanLines[0]?.slice(0, 140) || "Saved Screenshot";
  const summary = cleanLines.slice(0, 3).join(" ").slice(0, 400) || null;
  const urlMatch = text.match(/https?:\/\/[^\s]+/i);

  return {
    category: detectFallbackCategory(text),
    title,
    summary,
    company: null,
    role: null,
    deadline: null,
    location: null,
    skills: [],
    details: urlMatch ? { url: urlMatch[0].slice(0, 500) } : null,
    extractedText: text.slice(0, 20000),
  };
}

function toUserMessage(error) {
  const message = String(error?.message || "");

  if (message.startsWith("No readable text")) {
    return message;
  }

  if (Number(error?.status) === 429) {
    return "The AI service is busy right now. Please retry in a minute.";
  }

  return "We couldn't process this screenshot. Please try again.";
}

async function createAutomaticReminder({ userId, memory, title, reminderDate }) {
  if (!reminderDate || reminderDate <= new Date()) return;

  const existing = await prisma.reminder.findFirst({
    where: {
      userId,
      screenshotId: memory.id,
      type: "automatic",
    },
    select: { id: true },
  });

  if (existing) return;

  await prisma.reminder.create({
    data: {
      userId,
      screenshotId: memory.id,
      title: `Deadline: ${title || memory.fileName}`,
      remindAt: reminderDate,
      type: "automatic",
    },
  });
}

/**
 * Full processing pipeline for one saved screenshot:
 * download -> Gemini vision (OCR + categorize + extract) -> save -> embedding -> reminder.
 *
 * Never throws: failures are recorded on the memory (status "failed").
 * Callers must have already verified that the user may access this memory;
 * ownership is still enforced here as defense in depth.
 */
export async function processMemory(memoryId, userId) {
  const memory = await prisma.screenshot.findFirst({
    where: { id: memoryId, userId },
  });

  if (!memory) {
    return { ok: false, reason: "not_found" };
  }

  try {
    await prisma.screenshot.update({
      where: { id: memory.id },
      data: { status: "processing", processingError: null },
    });

    // 1. Download the image from private storage.
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(memory.fileName);

    if (error || !data) {
      throw new Error(
        `Image download failed: ${error?.message || "no data returned"}`
      );
    }

    const buffer = Buffer.from(await data.arrayBuffer());
    const mimeType = detectMimeType(memory.fileName, data.type);

    // 2. Read + understand the screenshot. Gemini vision is primary;
    //    Tesseract is a fallback if the vision call fails.
    let result;

    try {
      result = await analyzeImage({ buffer, mimeType });
    } catch (visionError) {
      console.error(
        `[process ${memory.id}] Gemini vision failed, using OCR fallback:`,
        visionError?.message
      );

      const text = await extractTextFromImage(buffer);

      if (!text) {
        throw new Error("No readable text was found in this screenshot.");
      }

      try {
        result = await analyzeText(text);
        result.extractedText = text;
      } catch (textAiError) {
        console.error(
          `[process ${memory.id}] Gemini text fallback failed, saving heuristic OCR extraction:`,
          textAiError?.message
        );
        result = buildFallbackExtraction(text);
      }
    }

    // 3. Validate dates. Never schedule reminders from implausible dates.
    let deadlineDate = createIndiaDeadlineDate(result.deadline);

    if (deadlineDate && !isPlausibleDeadline(deadlineDate)) {
      deadlineDate = null;
    }

    const reminderDate = deadlineDate
      ? createIndiaReminderDate(result.deadline)
      : null;

    // 4. Save everything atomically.
    const informationData = {
      title: result.title,
      summary: result.summary,
      company: result.company,
      role: result.role,
      deadline: deadlineDate,
      location: result.location,
      skills: result.skills,
      details: result.details ?? Prisma.DbNull,
    };

    await prisma.$transaction([
      prisma.screenshot.update({
        where: { id: memory.id },
        data: {
          extractedText: result.extractedText,
          category: result.category,
          status: "processed",
          processingError: null,
          processedAt: new Date(),
        },
      }),
      prisma.extractedInformation.upsert({
        where: { screenshotId: memory.id },
        create: { screenshotId: memory.id, ...informationData },
        update: informationData,
      }),
    ]);

    // 5. Best-effort extras: a failure here must not fail the memory.
    try {
      const searchableText = buildSearchableText(result);

      if (searchableText.trim()) {
        const embedding = await generateEmbedding(searchableText);
        await saveEmbedding(memory.id, embedding);
      }
    } catch (embeddingError) {
      console.error(
        `[process ${memory.id}] Embedding skipped:`,
        embeddingError?.message
      );
    }

    try {
      await createAutomaticReminder({
        userId,
        memory,
        title: result.title,
        reminderDate,
      });
    } catch (reminderError) {
      console.error(
        `[process ${memory.id}] Automatic reminder skipped:`,
        reminderError?.message
      );
    }

    return { ok: true };
  } catch (error) {
    console.error(`[process ${memory.id}] Processing failed:`, error?.message);

    try {
      await prisma.screenshot.update({
        where: { id: memory.id },
        data: {
          status: "failed",
          processingError: toUserMessage(error),
        },
      });
    } catch (updateError) {
      console.error(
        `[process ${memory.id}] Could not record failure:`,
        updateError?.message
      );
    }

    return { ok: false, reason: "failed" };
  }
}
