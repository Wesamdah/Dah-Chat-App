"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatChatTimestamp } from "@/lib/formatTime";

interface Props {
  authUserId: number;
  conversationId: number;
  messages: any[];
  setMessages: React.Dispatch<React.SetStateAction<any[]>>;
  nextCursor: number | null;
  setNextCursor: React.Dispatch<React.SetStateAction<number | null>>;
  loading: boolean;
}

export default function MessageList({
  authUserId,
  conversationId,
  messages,
  setMessages,
  nextCursor,
  setNextCursor,
  loading,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [loadingMore, setLoadingMore] = useState(false);

  const [showNewMessageButton, setShowNewMessageButton] = useState(false);

  const lastMessageId = messages[messages.length - 1]?.id; // to track new messages

  const senderId = messages[messages.length - 1]?.senderId;

  // Load older messages
  const loadOlderMessages = async () => {
    if (!nextCursor || loadingMore) return;

    const container = containerRef.current;
    if (!container) return;

    setLoadingMore(true);

    const previousScrollHeight = container.scrollHeight;

    try {
      const res = await fetch(
        `https://dah-chat-app.vercel.app/api/conversations/${conversationId}/messages?cursor=${nextCursor}&limit=20`,
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.error || "Failed to load older messages");

      if (data.messages?.length) {
        setMessages((prev) => [...data.messages, ...prev]);
        setNextCursor(data.nextCursor ?? null);

        requestAnimationFrame(() => {
          const newScrollHeight = container.scrollHeight;
          container.scrollTop += newScrollHeight - previousScrollHeight;
        });
      } else {
        setNextCursor(null);
      }
    } catch (err) {
      console.error("Load older messages error:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  const isAtBottom = () => {
    const container = containerRef.current;
    if (!container) return true;

    const threshold = 80; // free space to consider as "bottom"
    return (
      // scrollHeight - scrollTop - clientHeight < threshold
      //explanation: total height - how much scrolled - visible height < threshold
      container.scrollHeight - container.scrollTop - container.clientHeight <
      threshold
    );
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowNewMessageButton(false);
  };

  // don't auto scroll to bottom if it's not already near bottom when new message arrives
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (isAtBottom()) {
        setShowNewMessageButton(false);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const items = useMemo(() => {
    const out: Array<
      | { type: "date"; key: string; date: string | Date }
      | { type: "msg"; key: string; msg: any }
    > = [];

    let lastDayKey = "";
    for (const m of messages) {
      const d = new Date(m.createdAt);
      const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

      if (dayKey !== lastDayKey) {
        out.push({ type: "date", key: `date-${dayKey}`, date: m.createdAt });
        lastDayKey = dayKey;
      }
      out.push({ type: "msg", key: `msg-${m.id}`, msg: m });
    }
    return out;
  }, [messages]);

  useEffect(() => {
    if (!loading) {
      bottomRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [loading]);

  // auto scroll to bottom when new message arrives only if already near bottom
  useEffect(() => {
    if (!containerRef.current) return;

    if (isAtBottom()) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setShowNewMessageButton(false);
    } else {
      setShowNewMessageButton(true);
    }
  }, [lastMessageId]);

  return (
    <>
      {showNewMessageButton && senderId !== authUserId && (
        <div className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2">
          <Button
            variant="secondary"
            size="sm"
            onClick={scrollToBottom}
            className="bg-blue-300 text-white shadow-md"
          >
            ↓ New Message
          </Button>
        </div>
      )}
      <div
        ref={containerRef}
        className="relative flex-1 overflow-y-auto p-4"
        style={{
          backgroundColor: "rgba(141, 178, 216, 0.4)",
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.08) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="relative h-full w-full space-y-2">
          {/* Load older */}
          {nextCursor && (
            <div className="flex justify-center pb-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={loadOlderMessages}
                disabled={loadingMore}
              >
                {loadingMore ? "Loading..." : "Load older"}
              </Button>
            </div>
          )}
          {/* Message Content */}
          {loading ? (
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-20 w-20 animate-spin rounded-full border-[6px] border-blue-200 border-t-blue-600 shadow-md" />
            </div>
          ) : (
            items.map((item) => {
              if (item.type === "date") {
                const label = formatChatTimestamp(item.date);
                const isTimeOnly = /^\d{2}:\d{2}$/.test(label);
                if (isTimeOnly) return null;

                return (
                  <div key={item.key} className="my-3 flex justify-center">
                    <div className="rounded-full bg-black/20 px-3 py-1 text-xs text-white">
                      {label}
                    </div>
                  </div>
                );
              }

              const m = item.msg;
              const isMe = m.senderId === authUserId;

              return (
                <div
                  key={item.key}
                  className={cn(
                    "flex w-full pb-2",
                    isMe ? "justify-end" : "justify-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[78%] rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm",
                      isMe
                        ? "text-foreground bg-[#D9FDD3]"
                        : "text-foreground bg-white",
                    )}
                  >
                    <div className="wrap-break-word whitespace-pre-wrap">
                      {m.content}
                    </div>
                    <div className="text-muted-foreground mt-1 flex items-center justify-end gap-1 text-[11px]">
                      <span>{formatChatTimestamp(m.createdAt)}</span>
                      {isMe && <span>✓✓</span>}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          <div ref={bottomRef} />
        </div>
      </div>
    </>
  );
}
