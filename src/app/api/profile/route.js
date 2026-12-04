import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_RETENTION_DAYS,
  getUserRetentionSettings,
  updateUserRetentionSettings,
  cleanupExpiredMemoriesForUser,
} from "@/services/cleanupService";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const [user, retention] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, name: true, email: true, createdAt: true },
      }),
      getUserRetentionSettings(session.user.id),
    ]);

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: { ...user, ...retention },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const hasName = body.name !== undefined;
    const hasRetention =
      body.autoDeleteExpired !== undefined || body.autoDeleteDays !== undefined;

    if (!hasName && !hasRetention) {
      return NextResponse.json(
        { message: "No fields provided to update." },
        { status: 400 }
      );
    }

    if (hasName) {
      const name = body.name?.trim();
      if (!name) {
        return NextResponse.json(
          { message: "Name is required." },
          { status: 400 }
        );
      }
      if (name.length > 100) {
        return NextResponse.json(
          { message: "Name must be 100 characters or less." },
          { status: 400 }
        );
      }

      await prisma.user.update({
        where: { id: session.user.id },
        data: { name },
      });
    }

    if (
      body.autoDeleteDays !== undefined &&
      !ALLOWED_RETENTION_DAYS.includes(Number(body.autoDeleteDays))
    ) {
      return NextResponse.json(
        { message: "Retention days must be 7, 30, 90, or 180." },
        { status: 400 }
      );
    }

    let retention;
    let cleanedUp = 0;

    if (hasRetention) {
      retention = await updateUserRetentionSettings(session.user.id, {
        autoDeleteExpired: body.autoDeleteExpired,
        autoDeleteDays: body.autoDeleteDays,
      });

      if (retention.autoDeleteExpired) {
        const res = await cleanupExpiredMemoriesForUser(session.user.id);
        cleanedUp = res.deletedCount;
      }
    } else {
      retention = await getUserRetentionSettings(session.user.id);
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    return NextResponse.json({
      success: true,
      message: "Settings updated successfully.",
      cleanedUp,
      user: { ...user, ...retention },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update settings." },
      { status: 500 }
    );
  }
}
