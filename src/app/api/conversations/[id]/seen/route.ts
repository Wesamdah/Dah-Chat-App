import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../../lib/prisma";
import { getAuthUser } from "../../../../../../utils/auth";
import { pusher } from "../../../../../../lib/pusher";

export async function POST(
  requset: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const conversationId = Number(id);

    const isMember = await prisma.conversationUser.findUnique({
      where: {
        userId_conversationId: { userId: authUser.id, conversationId },
      },
    });
    if (!isMember) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const unseenMessages = await prisma.message.findMany({
      where: {
        conversationId,
        senderId: { not: authUser.id },
        seenBy: { none: { userId: authUser.id } },
      },
      select: {
        id: true,
      },
    });

    if (unseenMessages.length === 0) {
      await pusher.trigger(`user-${authUser.id}-inbox`, "conversation-seen", {
        conversationId,
        resetUnread: true,
      });

      return NextResponse.json({ ok: true, updated: 0 }, { status: 200 });
    }

    // seen records
    await prisma.messageSeen.createMany({
      data: unseenMessages.map((message) => ({
        messageId: message.id,
        userId: authUser.id,
      })),
      skipDuplicates: true,
    });

    // Inside the converstaion
    await pusher.trigger(
      `conversation-${conversationId}`, // channel name
      "messages-seen", // event name
      {
        messageIds: unseenMessages.map((message) => message.id), // payload
        seenBy: authUser.id,
      },
    );

    // inside the sidebar
    await pusher.trigger(`user-${authUser.id}-inbox`, "conversation-seen", {
      conversationId,
      resetUnread: true,
    });

    console.log("SEEN HIT", { conversationId, by: authUser.id });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Error marking messages as seen:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
