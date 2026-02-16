"use client";

import { useEffect, useMemo, useState } from "react";
import { getPusherClient } from "../../../../lib/pusher-client";
import { formatChatTimestamp } from "@/lib/formatTime";
import { cn } from "@/lib/utils";

type PeerUser = {
  id: number;
  name: string;
  isOnline?: boolean;
  lastSeen?: string | Date | null;
};

interface Props {
  authUserId: number;
  conversationId: number;
  peerUser: PeerUser | null;
}

interface PresencePayload {
  userId: number;
  isOnline: boolean;
  lastSeen: string | null; // ISO
}

export default function ChatHeader({
  peerUser,
  authUserId,
  conversationId,
}: Props) {
  const [isOnline, setIsOnline] = useState<boolean>(!!peerUser?.isOnline);
  const [lastSeen, setLastSeen] = useState<string | Date | null>(
    (peerUser as any)?.lastSeen ?? null,
  );
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setIsOnline(!!peerUser?.isOnline);
    setLastSeen((peerUser as any)?.lastSeen ?? null);
  }, [peerUser?.id]);

  useEffect(() => {
    if (!peerUser?.id) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `private-user-${peerUser.id}-presence`;
    const channel = pusher.subscribe(channelName);

    const onPresence = (payload: PresencePayload) => {
      if (payload.userId !== peerUser.id) return;

      setIsOnline(!!payload.isOnline);
      if (!payload.isOnline && payload.lastSeen) {
        setLastSeen(payload.lastSeen);
      }
    };

    channel.bind("presence-updated", onPresence);

    return () => {
      channel.unbind("presence-updated", onPresence);
      pusher.unsubscribe(channelName);
    };
  }, [peerUser?.id]);

  // typing channel (server events)
  useEffect(() => {
    if (!conversationId) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `presence-typing-${conversationId}`;
    const channel = pusher.subscribe(channelName);

    const onTypingStart = (payload: any) => {
      if (Number(payload?.userId) === Number(authUserId)) return;
      setIsTyping(true);
    };

    const onTypingStop = (payload: any) => {
      if (Number(payload?.userId) === Number(authUserId)) return;
      setIsTyping(false);
    };

    channel.bind("typing-start", onTypingStart);
    channel.bind("typing-stop", onTypingStop);

    channel.bind("pusher:subscription_succeeded", () => {});

    channel.bind("pusher:subscription_error", (status: any) => {});

    // this is a global catch-all for any events on this channel, useful for debugging
    (channel as any).bind_global?.((eventName: string, data: any) => {});

    return () => {
      channel.unbind("typing-start", onTypingStart);
      channel.unbind("typing-stop", onTypingStop);
      pusher.unsubscribe(channelName);
      setIsTyping(false); // Clear typing state on unmount
    };
  }, [conversationId, authUserId]);

  const subtitle = useMemo(() => {
    if (isTyping) return "typing...";
    if (isOnline) return "online";
    if (!lastSeen) return "last seen recently";
    return `last seen ${formatChatTimestamp(lastSeen)}`;
  }, [isTyping, isOnline, lastSeen]);

  if (!peerUser) return null;

  return (
    <div className="bg-background flex items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full font-semibold">
          {peerUser.name?.slice(0, 1)?.toUpperCase() ?? "?"}
        </div>

        <div className="min-w-0">
          <div className="truncate font-semibold">{peerUser.name}</div>
          <div className={cn("text-muted-foreground text-xs")}>{subtitle}</div>
        </div>
      </div>
    </div>
  );
}
