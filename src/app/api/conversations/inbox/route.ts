import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { getAuthUser } from "../../../../../utils/auth";

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const converstaions = await prisma.conversation.findMany({
      where: {
        users: {
          some: {
            userId: authUser.id,
          },
        },
      },
      include: {
        lastMessage: true,
        // method one to get users in conversation and count of unseen messages
        // users: {
        //   include: {
        //     user: true,
        //   },
        // },
        // messages: {
        //   where: {
        //     senderId: { not: authUser.id },
        //     seenBy: { none: { userId: authUser.id } },
        //   },
        //   select: {
        //     id: true,
        //   },
        // },
        // method two to get users in conversation and count of unseen messages
        users: {
          include: {
            user: true,
          },
        },
        _count: {
          select: {
            messages: {
              where: {
                senderId: { not: authUser.id },
                seenBy: { none: { userId: authUser.id } },
              },
            },
          },
        },
      },

      orderBy: { updatedAt: "desc" }, // Order by most recently updated conversations
    });

    // method one to get unseen messages count
    ////////////////////////////////////////////
    // const inboxConversations = converstaions.map((converstaion) => ({
    //   ...converstaion,
    //   unseenMessagesCount: converstaion.messages.length,
    //   messages: undefined, // Remove messages from the response , because we only need the count
    // }));
    ///////////////////////////////////////////
    // method two to get unseen messages count
    ///////////////////////////////////////////
    const inboxConversations = converstaions.map((converstaion) => ({
      ...converstaion,
      unseenMessagesCount: converstaion._count.messages,
      _count: undefined, // Remove _count from the response , because we only need the count of unseen messages
    }));
    ///////////////////////////////////////////

    return NextResponse.json(inboxConversations, { status: 200 });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
