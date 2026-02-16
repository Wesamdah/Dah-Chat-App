"use client";

import { useForm, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useEffect, useRef } from "react";
import { Channel } from "pusher-js";

type FormValues = { content: string };

interface Props {
  authUserId: number;
  conversationId: number;
  onSent: (msg: any) => void;
  typingChannelRef: React.RefObject<Channel | null>;
}

export default function MessageComposer({ conversationId, onSent }: Props) {
  const { control, handleSubmit, reset, formState, watch } =
    useForm<FormValues>({
      defaultValues: { content: "" },
    });

  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTyping = useRef(false);
  const requestAbort = useRef<AbortController | null>(null);

  const content = watch("content");

  async function sendTypingStart() {
    requestAbort.current?.abort();
    requestAbort.current = new AbortController();

    try {
      await fetch("https://dah-chat-app.vercel.app/api/typing/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId }),
        signal: requestAbort.current.signal,
      });
    } catch {
      // Avoid showing errors to the user for typing status updates, as they are not critical. Just ensure that we clean up any pending requests to prevent memory leaks or unintended side effects.
    }
  }

  async function sendTypingStop() {
    requestAbort.current?.abort();
    requestAbort.current = new AbortController();

    try {
      await fetch("https://dah-chat-app.vercel.app/api/typing/stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId }),
        signal: requestAbort.current.signal,
      });
    } catch {
      // Avoid showing errors to the user for typing status updates, as they are not critical. Just ensure that we clean up any pending requests to prevent memory leaks or unintended side effects.
    }
  }

  useEffect(() => {
    if (!content) {
      if (isTyping.current) {
        sendTypingStop();
        isTyping.current = false;
      }
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      return;
    }

    if (!isTyping.current) {
      sendTypingStart();
      isTyping.current = true;
    }

    if (typingTimeout.current) clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(() => {
      if (isTyping.current) {
        sendTypingStop();
        isTyping.current = false;
      }
    }, 2500);

    return () => {
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, [content, conversationId]);

  const onSubmit = async (values: FormValues) => {
    const trimmed = values.content.trim();
    if (!trimmed) return;

    // وقف typing فوراً
    if (isTyping.current) {
      await sendTypingStop();
      isTyping.current = false;
    }

    // امسح التايمر لو موجود
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
      typingTimeout.current = null;
    }

    const res = await fetch("https://dah-chat-app.vercel.app/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: trimmed, conversationId }),
    });

    const data = await res.json();
    if (!res.ok) return;

    onSent(data);
    reset({ content: "" });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2 border-t p-3">
      <Controller
        name="content"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            placeholder="Type a message..."
            disabled={formState.isSubmitting}
          />
        )}
      />

      <Button type="submit" disabled={formState.isSubmitting}>
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
