import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../../../../../utils/auth";
import prisma from "../../../../../lib/prisma";
import { pusher } from "../../../../../lib/pusher";

function parsePresenceChannel(channelNmae: string) {
  const m = channelNmae.match(/^private-user-(\d+)-presence$/);
  if (!m) return;
  return {
    targetUserId: Number(m[1]),
  };
}

function parseTypingChannel(channelName: string) {
  const m = channelName.match(/^presence-typing-(\d+)$/);
  if (!m) return null;
  return { conversationId: Number(m[1]) };
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await request.formData();
    const socket_id = String(form.get("socket_id") ?? "");
    const channel_name = String(form.get("channel_name") ?? "");

    if (!socket_id || !channel_name) {
      return NextResponse.json({ error: "Bad Request" }, { status: 400 });
    }

    // 1) ✅ presence channel
    const presenceParsed = parsePresenceChannel(channel_name);
    if (presenceParsed) {
      const { targetUserId } = presenceParsed;

      // allowed if same user OR there is shared conversation
      if (targetUserId !== authUser.id) {
        const sharedConversation = await prisma.conversation.findFirst({
          where: {
            users: { some: { userId: authUser.id } },
            AND: { users: { some: { userId: targetUserId } } },
          },
          select: { id: true },
        });

        if (!sharedConversation) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      }

      const authResponse = pusher.authorizeChannel(socket_id, channel_name);
      return NextResponse.json(authResponse);
    }

    // 2) ✅ typing channel
    const typingParsed = parseTypingChannel(channel_name);
    if (typingParsed) {
      const { conversationId } = typingParsed;

      const isMember = await prisma.conversationUser.findUnique({
        where: {
          userId_conversationId: { userId: authUser.id, conversationId },
        },
        select: { id: true },
      });

      if (!isMember) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const authResponse = pusher.authorizeChannel(socket_id, channel_name, {
        user_id: String(authUser.id),
        user_info: {
          name: authUser.name,
        },
      });
      console.log("AUTH CHANNEL:", channel_name);
      return NextResponse.json(authResponse);
    }

    // 3) none matched
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch (e) {
    console.error("Pusher auth error:", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
