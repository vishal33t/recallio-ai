import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { generateEmbedding } from "@/services/embeddingService";
import { saveEmbedding } from "@/services/embeddingDatabaseService";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    // Require an authenticated user.
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { screenshotId } = body;

    if (!screenshotId) {
      return NextResponse.json(
        { error: "Screenshot ID is required." },
        { status: 400 }
      );
    }

    // Fetch only a memory owned by the logged-in user.
    const memory = await prisma.screenshot.findFirst({
      where: {
        id: screenshotId,
        userId: session.user.id,
      },
      include: {
        extractedInformation: true,
      },
    });

    if (!memory) {
      return NextResponse.json(
        { error: "Memory not found." },
        { status: 404 }
      );
    }

    const information = memory.extractedInformation;

    if (!information) {
      return NextResponse.json(
        { error: "No extracted information exists for this memory." },
        { status: 400 }
      );
    }

    // Check whether an embedding already exists.
    const existingEmbedding = await prisma.$queryRaw`
      SELECT "embedding" IS NOT NULL AS "hasEmbedding"
      FROM "ExtractedInformation"
      WHERE "screenshotId" = ${screenshotId}
      LIMIT 1
    `;

    if (existingEmbedding[0]?.hasEmbedding) {
      return NextResponse.json({
        success: true,
        message: "This memory already has an embedding.",
        title: information.title,
      });
    }

    // Build the text used for semantic search.
    const searchableText = [
      information.title,
      information.summary,
      information.company,
      information.role,
      information.location,
      ...(information.skills || []),
    ]
      .filter(Boolean)
      .join(" ");

    if (!searchableText.trim()) {
      return NextResponse.json(
        { error: "This memory has no searchable information." },
        { status: 400 }
      );
    }

    // Generate and save the embedding using existing services.
    const embedding = await generateEmbedding(searchableText);

    await saveEmbedding(screenshotId, embedding);

    return NextResponse.json({
      success: true,
      message: "Embedding generated and saved successfully.",
      title: information.title,
      dimensions: embedding.length,
    });
  } catch (error) {
    console.error("Backfill embedding error:", error);

    return NextResponse.json(
      { error: "Failed to generate the missing embedding." },
      { status: 500 }
    );
  }
}