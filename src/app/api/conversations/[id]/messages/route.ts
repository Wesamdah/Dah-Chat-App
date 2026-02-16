import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../../lib/prisma";
import { getAuthUser } from "../../../../../../utils/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const conversationId = Number(id);
    const { searchParams } = new URL(request.url); // /api/conversations/12/messages?cursor=87&limit=20 example

    const cursor = searchParams.get("cursor");
    const limit = Number(searchParams.get("limit") ?? 20); // default limit to 20

    if (isNaN(conversationId)) {
      return NextResponse.json(
        { error: "Invalid conversation ID" },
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

    const messages = await prisma.message.findMany({
      where: {
        conversationId: conversationId,
      },
      take: limit + 1,
      ...(cursor && { skip: 1, cursor: { id: Number(cursor) } }),
      orderBy: {
        id: "desc",
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        attachments: true,
        seenBy: {
          include: {
            user: true,
          },
        },
      },
    });

    let nextCursor: number | null = null;

    if (messages.length > limit) {
      const nextMessage = messages.pop();
      nextCursor = nextMessage!.id;
    }

    messages.reverse();

    return NextResponse.json({ messages, nextCursor }, { status: 200 });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
