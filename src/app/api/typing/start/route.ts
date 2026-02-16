import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { getAuthUser } from "../../../../../utils/auth";
import { pusher } from "../../../../../lib/pusher";

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { conversationId } = await req.json();

    if (!conversationId || Number.isNaN(Number(conversationId))) {
      return NextResponse.json({ error: "Bad Request" }, { status: 400 });
    }

    const isMember = await prisma.conversationUser.findUnique({
      where: {
        userId_conversationId: {
          userId: authUser.id,
          conversationId: Number(conversationId),
        },
      },
      select: { id: true },
    });

    if (!isMember) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await pusher.trigger(
      `presence-typing-${Number(conversationId)}`,
      "typing-start",
      { userId: authUser.id },
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("typing start error:", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
