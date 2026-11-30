import { NextResponse, after } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { processMemory } from "@/services/processingService";

export const maxDuration = 60;

// A memory stuck in "processing" longer than this is assumed to have been
// interrupted (e.g. the serverless function was stopped) and may be retried.
const STALE_PROCESSING_MS = 5 * 60 * 1000;

/**
 * (Re)run AI processing for one of the current user's memories.
 * Responds immediately; the work continues in the background.
 */
export async function POST(_request, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const userId = session.user.id;

    const memory = await prisma.screenshot.findFirst({
      where: { id, userId },
      select: { id: true, status: true, createdAt: true },
    });

    if (!memory) {
      return NextResponse.json(
        { message: "Memory not found." },
        { status: 404 }
      );
    }

    const processingIsFresh =
      memory.status === "processing" &&
      Date.now() - memory.createdAt.getTime() < STALE_PROCESSING_MS;

    if (processingIsFresh) {
      return NextResponse.json(
        { message: "This memory is already being processed." },
        { status: 409 }
      );
    }

    await prisma.screenshot.update({
      where: { id: memory.id },
      data: { status: "processing", processingError: null },
    });

    after(() => processMemory(memory.id, userId));

    return NextResponse.json(
      { success: true, message: "Processing started.", status: "processing" },
      { status: 202 }
    );
  } catch (error) {
    console.error("Reprocess error:", error?.message);

    return NextResponse.json(
      { success: false, message: "We couldn't start processing. Please try again." },
      { status: 500 }
    );
  }
}
