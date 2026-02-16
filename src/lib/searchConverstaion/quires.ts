"use server";

import prisma from "../../../lib/prisma";
import { getAuthUser } from "../../../utils/auth";
import { pusher } from "../../../lib/pusher";

export async function findOrCreateConversationByEmail(email: string) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) throw new Error("Unauthorized");

    const targetUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!targetUser) {
      return { error: "User not found" };
    }

    if (targetUser.id === authUser.id) {
      return { error: "You cannot start a chat with yourself" };
    }

    // already exists conversation between the two users
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          { users: { some: { userId: authUser.id } } },
          { users: { some: { userId: targetUser.id } } },
        ],
      },
      include: {
        users: { include: { user: true } },
        lastMessage: true,
      },
    });

    if (existingConversation) {
      return { conversation: existingConversation };
    }

    // create new conversation
    const newConversation = await prisma.conversation.create({
      data: {
        users: {
          create: [{ userId: authUser.id }, { userId: targetUser.id }],
        },
      },
    });

    //  fetch the full conversation with all details to send via Pusher
    const fullConversation = await prisma.conversation.findUnique({
      where: { id: newConversation.id },
      include: {
        users: { include: { user: true } },
        lastMessage: true,
      },
    });

    // Notify both users about the new conversation via Pusher
    const participants = [authUser.id, targetUser.id];
    await Promise.all(
      participants.map((userId) =>
        pusher.trigger(`user-${userId}-inbox`, "conversation-created", {
          conversation: { ...fullConversation, unseenMessagesCount: 0 },
        }),
      ),
    );

    return { conversation: fullConversation };
  } catch (error) {
    console.error(error);
    return { error: "Something went wrong" };
  }
}
