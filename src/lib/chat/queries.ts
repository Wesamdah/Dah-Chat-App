import prisma from "../../../lib/prisma";

export async function getInbox(authUserId: number) {
  const conversations = await prisma.conversation.findMany({
    where: {
      users: { some: { userId: authUserId } },
    },
    include: {
      lastMessage: true,
      users: { include: { user: true } },
      _count: {
        select: {
          messages: {
            where: {
              senderId: { not: authUserId },
              seenBy: { none: { userId: authUserId } },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const inbox = conversations.map((conversation) => ({
    ...conversation,
    // ✅ نفس الاسم يلي UI عم يستخدمه
    unseenMessagesCount: conversation._count.messages,
    // (اختياري) نظّف _count لأنك ما عاد تحتاجه
    _count: undefined,
  }));

  console.log(
    "INBOX COUNTS:",
    inbox.map((c) => ({ id: c.id, unseen: c.unseenMessagesCount })),
  );

  return inbox;
}
