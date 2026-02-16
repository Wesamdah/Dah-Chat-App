"use client";

import { useContext, useEffect, useMemo, useState, createContext } from "react";

import { getPusherClient } from "../../../../lib/pusher-client";

type InboxItem = any;

type InboxUpdatePayload = {
  conversationId: number;
  lastMessage: {
    content: string;
    createdAt: string;
    senderId?: number;
  };
  incrementUnread?: boolean;
};

type InboxContextValue = {
  items: Array<InboxItem>;
  setItems: React.Dispatch<React.SetStateAction<Array<InboxItem>>>;
};

const InboxContext = createContext<InboxContextValue | null>(null);

export function InboxProvider({
  authUserId,
  initialItems,
  children,
}: {
  authUserId: number;
  initialItems: InboxItem[];
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<InboxItem[]>(initialItems);

  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `user-${authUserId}-inbox`;
    const channel = pusher.subscribe(channelName);

    const onUpdated = (data: InboxUpdatePayload) => {
      setItems((prev) => {
        const index = prev.findIndex((item) => item.id === data.conversationId);
        if (index === -1) {
          // If the conversation is not in the inbox
          return prev;
        }
        const updated = [...prev];
        const conv = { ...updated[index] };

        conv.lastMessage = {
          ...(conv.lastMessage ?? {}),
          content: data.lastMessage.content,
          createdAt: data.lastMessage.createdAt,
          senderId: data.lastMessage.senderId,
        };
        conv.updatedAt = data.lastMessage.createdAt;

        if (data.incrementUnread === true) {
          conv.unseenMessagesCount = (conv.unseenMessagesCount ?? 0) + 1;
        }

        updated.splice(index, 1); // Remove the conversation from its current position
        updated.unshift(conv); // Add it to the top of the list
        return updated;
      });
    };

    const onSeen = (payload: any) => {
      const { conversationId } = payload;
      setItems((prev) =>
        prev.map((item) =>
          item.id === conversationId
            ? { ...item, unseenMessagesCount: 0 }
            : item,
        ),
      );
    };

    const onCreated = (payload: any) => {
      const conv = payload.conversation;
      if (!conv) return;

      setItems((prev) => {
        if (prev.some((item) => item.id === conv.id)) return prev;
        return [conv, ...prev];
      });
    };

    channel.bind("conversation-updated", onUpdated);
    channel.bind("conversation-seen", onSeen);
    channel.bind("conversation-created", onCreated);

    return () => {
      channel.unbind("conversation-updated", onUpdated);
      channel.unbind("conversation-seen", onSeen);
      channel.unbind("conversation-created", onCreated);
      pusher.unsubscribe(channelName);
    };
  }, [authUserId]);

  const value = useMemo(() => ({ items, setItems }), [items]);

  return (
    <InboxContext.Provider value={value}>{children}</InboxContext.Provider>
  );
}

export function useInbox() {
  const ctx = useContext(InboxContext);
  if (!ctx) throw new Error("useInbox must be used inside InboxProvider");
  return ctx;
}
