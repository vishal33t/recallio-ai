import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { attachSignedImageUrls } from "@/lib/storage";
import { checkRateLimit } from "@/lib/rateLimit";
import { generateEmbedding } from "@/services/embeddingService";
import { generateWithFallback } from "@/services/aiService";

function formatMemoryForContext(memory, index) {
  const info = memory.extractedInformation;
  const deadlineStr = info?.deadline
    ? new Date(info.deadline).toISOString().slice(0, 10)
    : "None";

  const detailsStr =
    info?.details && typeof info.details === "object"
      ? Object.entries(info.details)
          .filter(([, v]) => v !== null && v !== undefined && String(v) !== "")
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ")
      : "";

  return [
    `[Memory ${index + 1}]`,
    `Title: ${info?.title || memory.fileName}`,
    `Category: ${memory.category || "other"}`,
    `Saved: ${new Date(memory.createdAt).toISOString().slice(0, 10)}`,
    info?.company ? `Company: ${info.company}` : null,
    info?.role ? `Role: ${info.role}` : null,
    info?.location ? `Location: ${info.location}` : null,
    `Deadline: ${deadlineStr}`,
    info?.skills?.length ? `Skills: ${info.skills.join(", ")}` : null,
    detailsStr ? `Extra Details: ${detailsStr}` : null,
    info?.summary ? `Summary: ${info.summary}` : null,
    memory.extractedText
      ? `OCR Excerpt: ${memory.extractedText.slice(0, 450)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Conversational RAG assistant across the user's saved memories.
 * Retrieves top semantic matches via pgvector, augments with recent/deadline
 * memories for temporal questions, and generates a grounded answer with citations.
 */
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const rate = checkRateLimit(`ask:${session.user.id}`, {
      limit: 20,
      windowMs: 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "You're asking too fast. Please wait a moment and try again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json();
    const question = String(body?.question || "").trim();
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

    if (!question) {
      return NextResponse.json(
        { success: false, message: "Please enter a question." },
        { status: 400 }
      );
    }

    if (question.length > 1000) {
      return NextResponse.json(
        { success: false, message: "Question is too long (max 1000 chars)." },
        { status: 400 }
      );
    }

    const userId = session.user.id;
    const candidateMap = new Map();

    // 1. Semantic vector retrieval (best meaning matches)
    try {
      const queryEmbedding = await generateEmbedding(question);
      const vectorString = `[${queryEmbedding.join(",")}]`;

      const vectorMatches = await prisma.$queryRaw`
        SELECT
          s."id",
          s."userId",
          s."imageUrl",
          s."fileName",
          s."createdAt",
          s."category",
          s."status",
          s."extractedText",
          e."id" AS "informationId",
          e."title",
          e."summary",
          e."company",
          e."role",
          e."deadline",
          e."location",
          e."skills",
          e."details",
          (e."embedding" <=> ${vectorString}::vector) AS "distance"
        FROM "Screenshot" AS s
        INNER JOIN "ExtractedInformation" AS e ON e."screenshotId" = s."id"
        WHERE s."userId" = ${userId}
          AND e."embedding" IS NOT NULL
        ORDER BY e."embedding" <=> ${vectorString}::vector ASC
        LIMIT 6
      `;

      for (const row of vectorMatches) {
        candidateMap.set(row.id, {
          id: row.id,
          userId: row.userId,
          imageUrl: row.imageUrl,
          fileName: row.fileName,
          createdAt: row.createdAt,
          category: row.category,
          status: row.status,
          extractedText: row.extractedText,
          distance: Number(row.distance),
          extractedInformation: {
            id: row.informationId,
            title: row.title,
            summary: row.summary,
            company: row.company,
            role: row.role,
            deadline: row.deadline,
            location: row.location,
            skills: row.skills,
            details: row.details,
          },
        });
      }
    } catch (embedError) {
      console.warn(
        "Vector retrieval skipped, falling back to recent memories:",
        embedError.message
      );
    }

    // 2. Also include upcoming deadlines & recent memories so broad queries
    //    ("what deadlines do I have?", "summarize my recent saves") work reliably.
    const recentMemories = await prisma.screenshot.findMany({
      where: { userId, status: "processed" },
      include: { extractedInformation: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    });

    for (const mem of recentMemories) {
      if (!candidateMap.has(mem.id) && candidateMap.size < 10) {
        candidateMap.set(mem.id, mem);
      }
    }

    const rawSources = Array.from(candidateMap.values()).slice(0, 8);

    if (rawSources.length === 0) {
      return NextResponse.json({
        success: true,
        answer:
          "You don't have any processed memories yet. Upload a screenshot first, and I'll be able to answer questions, compare roles, and track deadlines across your vault.",
        sources: [],
      });
    }

    const signedSources = await attachSignedImageUrls(rawSources);

    const contextBlock = signedSources
      .map((mem, idx) => formatMemoryForContext(mem, idx))
      .join("\n\n---\n\n");

    const conversationHistory = history
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && m.content)
      .map((m) => `${m.role === "user" ? "User" : "Recallio"}: ${String(m.content).slice(0, 400)}`)
      .join("\n");

    const prompt = `You are Recallio AI, a personal memory intelligence assistant.
Today's date is ${new Date().toISOString().slice(0, 10)}.

Answer the user's question using ONLY the retrieved memories below.
- Cite supporting memories inline using [Memory 1], [Memory 2], etc.
- Be concise, structured, and directly actionable (use bullet points or short comparisons when comparing jobs/courses/deadlines).
- If a detail isn't in the retrieved memories, state that clearly instead of guessing.

RETRIEVED MEMORIES:
${contextBlock}

${conversationHistory ? `RECENT CONVERSATION:\n${conversationHistory}\n` : ""}
USER QUESTION:
${question}`;

    const response = await generateWithFallback({
      contents: prompt,
    });

    const answer =
      response?.text?.trim() ||
      "I couldn't generate an answer right now. Please try rephrasing your question.";

    return NextResponse.json({
      success: true,
      answer,
      sources: signedSources.map((s, idx) => ({
        refIndex: idx + 1,
        id: s.id,
        title: s.extractedInformation?.title || s.fileName,
        category: s.category || "other",
        company: s.extractedInformation?.company || null,
        deadline: s.extractedInformation?.deadline || null,
        imageUrl: s.imageUrl,
        distance: typeof s.distance === "number" ? s.distance : null,
      })),
    });
  } catch (error) {
    console.error("Ask AI error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to answer question." },
      { status: 500 }
    );
  }
}
