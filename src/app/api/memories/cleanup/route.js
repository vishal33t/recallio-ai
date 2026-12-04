import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { cleanupExpiredMemoriesForUser } from "@/services/cleanupService";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const result = await cleanupExpiredMemoriesForUser(session.user.id);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Manual cleanup error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to clean up expired memories." },
      { status: 500 }
    );
  }
}
