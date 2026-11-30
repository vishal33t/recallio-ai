import { NextResponse, after } from "next/server";
import { createHash } from "crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";
import { processMemory, STORAGE_BUCKET } from "@/services/processingService";

// Processing continues in the background after the response is sent,
// so the function needs enough time to finish OCR + AI.
export const maxDuration = 60;

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_UPLOADS_PER_MINUTE = 10;

/**
 * Detect the real image type from the file's first bytes.
 * The browser-provided MIME type and file name are user-controlled,
 * so they are never trusted.
 */
function detectImageType(buffer) {
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
}

export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to upload screenshots." },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Simple database-backed rate limit (works on serverless).
    const recentUploads = await prisma.screenshot.count({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - 60 * 1000) },
      },
    });

    if (recentUploads >= MAX_UPLOADS_PER_MINUTE) {
      return NextResponse.json(
        {
          message:
            "You're uploading too quickly. Please wait a minute and try again.",
        },
        { status: 429 }
      );
    }

    let formData;

    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { message: "The upload could not be read. Please try again." },
        { status: 400 }
      );
    }

    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { message: "Please choose an image to upload." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { message: "This file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Image must be smaller than 5 MB." },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const imageType = detectImageType(buffer);

    if (!imageType) {
      return NextResponse.json(
        { message: "Only PNG, JPG and WEBP images are supported." },
        { status: 415 }
      );
    }

    // Duplicate detection: same file already saved by this user.
    const contentHash = createHash("sha256").update(buffer).digest("hex");

    const duplicate = await prisma.screenshot.findFirst({
      where: { userId, contentHash },
      select: { id: true },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          message: "You've already saved this screenshot.",
          existingId: duplicate.id,
        },
        { status: 409 }
      );
    }

    // The extension comes from the detected type, never from the file name.
    const fileName = `${userId}/${crypto.randomUUID()}.${imageType.extension}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, buffer, {
        contentType: imageType.mimeType,
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError.message);

      return NextResponse.json(
        { message: "We couldn't store your image. Please try again." },
        { status: 502 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(fileName);

    let screenshot;

    try {
      screenshot = await prisma.screenshot.create({
        data: {
          userId,
          imageUrl: publicUrlData.publicUrl,
          fileName,
          contentHash,
          status: "processing",
        },
      });
    } catch (dbError) {
      // Don't leave an orphaned file in storage.
      await supabase.storage.from(STORAGE_BUCKET).remove([fileName]);
      throw dbError;
    }

    // Process in the background: the user is not blocked and can navigate away.
    after(() => processMemory(screenshot.id, userId));

    return NextResponse.json(
      {
        message: "Screenshot uploaded. Recallio is reading it now.",
        screenshot: {
          id: screenshot.id,
          status: screenshot.status,
          createdAt: screenshot.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload error:", error?.message);

    return NextResponse.json(
      { message: "Something went wrong while uploading. Please try again." },
      { status: 500 }
    );
  }
}
