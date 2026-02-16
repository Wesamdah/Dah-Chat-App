import { NextResponse, NextRequest } from "next/server";
import prisma from "../../../../lib/prisma";
import { getAuthUser } from "../../../../utils/auth";
import { pusher } from "../../../../lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => null);

    const state = body?.state as "visible" | "hidden" | undefined;

    if (state !== "visible" && state !== "hidden") {
      return NextResponse.json({ error: "Invalid state" }, { status: 400 });
    }

    const now = new Date();

    const isOnline = state === "visible";
    const lastSeen = state === "hidden" ? now : null;

    await prisma.user.update({
      where: {
        id: authUser.id,
      },
      data: {
        isOnline,
        ...(state === "hidden" ? { lastSeen: now } : {}),
      },
    });

    await pusher.trigger(
      `private-user-${authUser.id}-presence`,
      "presence-updated",
      {
        userId: authUser.id,
        isOnline,
        lastSeen: state === "hidden" ? now.toISOString() : null,
      },
    );

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Presence update error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
