"use client";

import { formatChatTimestamp } from "@/lib/formatTime";

export default function DateSeparator({ date }: { date: string | Date }) {
  const label = formatChatTimestamp(date);

  // If the label is in the format of "HH:mm", it means it's a time-only label, and we should not render a date separator for it.
  const isTimeOnly = /^\d{2}:\d{2}$/.test(label);
  if (isTimeOnly) return null;

  return (
    <div className="my-3 flex justify-center">
      <div className="rounded-full bg-black/20 px-3 py-1 text-xs text-white">
        {label === "Yesterday"
          ? "Yesterday"
          : label === "Today"
            ? "Today"
            : label}
      </div>
    </div>
  );
}
