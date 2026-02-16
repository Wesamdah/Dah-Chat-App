"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatChatTimestamp } from "@/lib/formatTime";

interface Props {
  authUserId: number;
  conversation: any;
}

export default React.memo(function ConversationRow({
  authUserId,
  conversation,
}: Props) {
  const params = useParams();
  const activeId = params?.id ? Number(params.id) : null; // chat/45

  const peerUser = conversation.users?.find(
    (user: any) => user.userId !== authUserId,
  )?.user;

  const title = peerUser?.name ?? "Unknown";

  const time = formatChatTimestamp(conversation.updatedAt);

  const unseenRaw = Number(conversation.unseenMessagesCount ?? 0);
  const unseen = Math.max(0, unseenRaw);
  const isActive = activeId === conversation.id;

  const lastMessage = conversation.lastMessage;
  const isFromMe =
    !!lastMessage?.senderId && lastMessage.senderId === authUserId;

  const lastMsgText = lastMessage?.content ?? "No messages yet";

  const displayLastMsg = lastMessage
    ? isFromMe
      ? `You: ${lastMsgText}`
      : `${peerUser?.name ?? "User"}: ${lastMsgText}`
    : "No messages yet";

  // ✅ مثل واتساب: ما نعرض badge إذا أنت داخل المحادثة (اختياري)
  const showBadge = unseen > 0 && !isActive;

  return (
    <Link
      href={`https://dah-chat-app.vercel.app/chat/${conversation.id}`}
      className={cn(
        "flex items-center gap-3 rounded-lg p-2 transition",
        isActive ? "bg-muted" : "hover:bg-muted/60",
      )}
    >
      <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full font-semibold">
        {title.slice(0, 1).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        {/* top row: title + time */}
        <div className="flex items-center justify-between gap-2">
          <div className="truncate font-medium">{title}</div>

          <div
            className={cn(
              "text-xs",
              showBadge
                ? "font-semibold text-green-600"
                : "text-muted-foreground",
            )}
          >
            {time}
          </div>
        </div>

        {/* bottom row: last message + unread badge */}
        <div className="flex items-center justify-between gap-2">
          <div
            className={cn(
              "truncate text-sm",
              showBadge
                ? "text-foreground font-medium"
                : "text-muted-foreground",
            )}
          >
            {displayLastMsg}
          </div>

          {showBadge && (
            <div className="shrink-0">
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1.5 text-[11px] leading-none font-semibold text-white">
                {unseen > 99 ? "99+" : unseen}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
});
