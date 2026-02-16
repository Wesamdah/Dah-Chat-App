import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../lib/prisma";
import { Prisma } from "../../../../prisma-client/generated/prisma/client";
import { getAuthUser } from "../../../../utils/auth";
import { pusher } from "../../../../lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const { content, conversationId } = body as {
      content: string;
      conversationId: number;
    };

    if (!content || !conversationId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const isMember = await prisma.conversationUser.findUnique({
      where: {
        userId_conversationId: {
          userId: authUser.id,
          conversationId: conversationId,
        },
      },
    });

    if (!isMember) {
      return NextResponse.json(
        { error: "You are not a member of this conversation" },
        { status: 403 },
      );
    }

    const { newMessage, peerUsers } = await prisma.$transaction(async (tx) => {
      const newMessage = await tx.message.create({
        data: { content, senderId: authUser.id, conversationId },
        include: { sender: true, attachments: true, seenBy: true },
      });

      await tx.conversation.update({
        where: { id: conversationId },
        data: { lastMessageId: newMessage.id }, // updatedAt تلقائي
      });

      const peerUsers = await tx.conversationUser.findMany({
        where: { conversationId, userId: { not: authUser.id } },
        select: { userId: true },
      });

      return { newMessage, peerUsers };
    });

    await pusher.trigger(`conversation-${conversationId}`, "new-message", {
      message: newMessage,
    });

    await pusher.trigger(`user-${authUser.id}-inbox`, "conversation-updated", {
      conversationId,
      lastMessage: {
        content: newMessage.content,
        createdAt: newMessage.createdAt,
        senderId: newMessage.senderId,
      },
      incrementUnread: false,
    });

    await Promise.all(
      peerUsers.map((u) =>
        pusher.trigger(`user-${u.userId}-inbox`, "conversation-updated", {
          conversationId,
          lastMessage: {
            content: newMessage.content,
            createdAt: newMessage.createdAt,
            senderId: newMessage.senderId,
          },
          incrementUnread: true,
        }),
      ),
    );

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error("Error creating message:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
