"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";
import { getPusherClient } from "../../../../lib/pusher-client";
import { Channel } from "pusher-js";

interface PeerUser {
  id: number;
  name: string;
  isOnline?: boolean;
}

interface Props {
  authUserId: number;
  conversationId: number;
  peerUser: PeerUser | null;
}

function upsertById(list: any[], msg: any) {
  const idx = list.findIndex((m) => m.id === msg.id);
  if (idx === -1) return [...list, msg];
  const copy = list.slice();
  copy[idx] = { ...copy[idx], ...msg };
  return copy;
}

function sortAsc(list: any[]) {
  return [...list].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export default function ChatRoom({
  authUserId,
  conversationId,
  peerUser,
}: Props) {
  const params = useParams();
  const activeId = params?.id ? Number(params.id) : null;
  const isActiveChat = activeId === conversationId;

  const [messages, setMessages] = useState<any[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const typingChannelRef = useRef<Channel | null>(null);
  const seenInFlightRef = useRef(false);

  const markSeen = useCallback(async () => {
    if (seenInFlightRef.current) return;
    if (document.visibilityState !== "visible") return;

    seenInFlightRef.current = true;
    try {
      await fetch(
        `https://dah-chat-app.vercel.app/api/conversations/${conversationId}/seen`,
        {
          method: "POST",
        },
      );
    } finally {
      setTimeout(() => (seenInFlightRef.current = false), 400);
    }
  }, [conversationId]);

  // fetch initial messages
  useEffect(() => {
    if (!isActiveChat) return;

    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `https://dah-chat-app.vercel.app/api/conversations/${conversationId}/messages?limit=20`,
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to load messages");
        if (cancelled) return;

        setMessages(sortAsc(data.messages ?? []));
        setNextCursor(data.nextCursor ?? null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [conversationId, isActiveChat]);

  // mark seen on open + tab visibility
  useEffect(() => {
    if (!isActiveChat) return;

    markSeen();
    const onVis = () => {
      if (document.visibilityState === "visible") markSeen();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [isActiveChat, markSeen]);

  // subscribe typing events
  useEffect(() => {
    if (!isActiveChat) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `presence-typing-${conversationId}`;
    const channel = pusher.subscribe(channelName);
    typingChannelRef.current = channel;

    return () => {
      pusher.unsubscribe(channelName);
      typingChannelRef.current = null;
    };
  }, [conversationId, isActiveChat]);

  // subscribe new messages & seen
  useEffect(() => {
    if (!isActiveChat) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `conversation-${conversationId}`;
    const channel = pusher.subscribe(channelName);

    const onNewMessage = (payload: any) => {
      const msg = payload?.message;
      if (!msg) return;

      setMessages((prev) => sortAsc(upsertById(prev, msg)));
      if (msg.senderId !== authUserId) markSeen();
    };

    const onMessagesSeen = (payload: any) => {
      const { messageIds, seenBy } = payload;
      setMessages((prev) =>
        prev.map((m) =>
          messageIds.includes(m.id)
            ? { ...m, seenBy: [...(m.seenBy ?? []), { userId: seenBy }] }
            : m,
        ),
      );
    };

    channel.bind("new-message", onNewMessage);
    channel.bind("messages-seen", onMessagesSeen);

    return () => {
      channel.unbind("new-message", onNewMessage);
      channel.unbind("messages-seen", onMessagesSeen);
      pusher.unsubscribe(channelName);
    };
  }, [conversationId, authUserId, markSeen, isActiveChat]);

  if (!isActiveChat) return null;

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col md:h-screen">
      <ChatHeader
        authUserId={authUserId}
        conversationId={conversationId}
        peerUser={peerUser}
      />
      <MessageList
        authUserId={authUserId}
        conversationId={conversationId}
        messages={messages}
        setMessages={setMessages}
        nextCursor={nextCursor}
        setNextCursor={setNextCursor}
        loading={loading}
      />
      <MessageComposer
        authUserId={authUserId}
        conversationId={conversationId}
        onSent={(m) => setMessages((prev) => sortAsc(upsertById(prev, m)))}
        typingChannelRef={typingChannelRef}
      />
    </div>
  );
}
