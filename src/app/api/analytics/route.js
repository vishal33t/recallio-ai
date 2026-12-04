import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUserAnalytics } from "@/services/analyticsService";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const analytics = await getUserAnalytics(session.user.id);

    return NextResponse.json({
      success: true,
      analytics,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load analytics." },
      { status: 500 }
    );
  }
}
