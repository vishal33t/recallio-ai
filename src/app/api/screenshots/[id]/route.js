import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";

/**
 * Lightweight status check used by the upload screen to follow
 * background processing without reloading the whole page.
 */
export async function GET(_request, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const memory = await prisma.screenshot.findFirst({
      where: { id, userId: session.user.id },
      select: {
        id: true,
        status: true,
        category: true,
        processingError: true,
        extractedInformation: {
          select: { title: true },
        },
      },
    });

    if (!memory) {
      return NextResponse.json(
        { message: "Memory not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: memory.id,
      status: memory.status,
      category: memory.category,
      title: memory.extractedInformation?.title || null,
      error: memory.processingError || null,
    });
  } catch (error) {
    console.error("Status error:", error?.message);

    return NextResponse.json(
      { message: "Couldn't check the status. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const memory = await prisma.screenshot.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!memory) {
      return NextResponse.json(
        { message: "Memory not found." },
        { status: 404 }
      );
    }

    const { error: storageError } =
      await supabase.storage
        .from("memory-images")
        .remove([memory.fileName]);

    if (storageError) {
      console.error(
        "Storage deletion error:",
        storageError
      );
    }

    await prisma.screenshot.delete({
      where: {
        id: memory.id,
      },
    });

    return NextResponse.json({
      message: "Memory deleted successfully.",
    });
  } catch (error) {
    console.error("Delete error:", error);

    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 500 }
    );
  }
}