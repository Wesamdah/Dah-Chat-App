import { NextResponse, NextRequest } from "next/server";
import prisma from "../../../../lib/prisma";
import { getAuthUser } from "../../../../utils/auth";
import { pusher } from "../../../../lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const { userIds } = body as { userIds: Array<number> };

    if (!userIds || userIds.length < 1) {
      return NextResponse.json(
        { error: "Conversation requires at least 2 users" },
        { status: 400 },
      );
    }

    const participants = Array.from(new Set([authUser.id, ...userIds]));

    const conversation = await prisma.conversation.create({
      data: {
        users: {
          create: participants.map((userId) => ({ userId })),
        },
      },
      include: {
        users: true,
      },
    });

    const fullConverstaion = await prisma.conversation.findUnique({
      where: {
        id: conversation.id,
      },
      include: {
        users: {
          include: {
            user: true,
          },
        },
        lastMessage: true,
      },
    });

    await Promise.all(
      participants.map((userId) =>
        pusher.trigger(`user-${userId}-inbox`, "conversation-created", {
          conversation: {
            ...fullConverstaion,
            unseenMessagesCount: 0,
          },
        }),
      ),
    );

    return NextResponse.json(conversation, { status: 201 });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
