"use client";

import { useRef, useEffect } from "react";

export default function PresenceProvider({
  authUserId,
}: {
  authUserId: number;
}) {
  const lastStateRef = useRef<"visible" | "hidden" | null>(null);

  async function send(state: "visible" | "hidden") {
    if (lastStateRef.current === state) return;
    lastStateRef.current = state;

    try {
      await fetch("https://dah-chat-app.vercel.app/api/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state }),
      });
    } catch (error) {}
  }

  useEffect(() => {
    const apply = () => {
      const state =
        document.visibilityState === "visible" ? "visible" : "hidden";
      send(state);
    };

    apply();

    document.addEventListener("visibilitychange", apply);

    return () => {
      document.removeEventListener("visibilitychange", apply);
    };
  }, [authUserId]);

  return null;
}
