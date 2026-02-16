"use client";

import { useMemo, useState } from "react";
import { Input } from "../ui/input";
import ConversationRow from "./ConversationRow";
import { useInbox } from "@/app/(ca)/chat/InboxProvider";

export default function ConversationList({
  authUserId,
}: {
  authUserId: number;
}) {
  const { items } = useInbox();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;

    return items.filter((conversation: any) => {
      const peerUser = conversation.users?.find(
        (u: any) => u.userId !== authUserId,
      )?.user;
      return (peerUser?.name ?? "").toLowerCase().includes(q);
    });
  }, [search, items, authUserId]);

  return (
    <div className="space-y-3 p-2">
      <Input
        placeholder="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="space-y-1">
        {filtered.map((conversation: any) => (
          <ConversationRow
            key={conversation.id}
            authUserId={authUserId}
            conversation={conversation}
          />
        ))}
      </div>
    </div>
  );
}
