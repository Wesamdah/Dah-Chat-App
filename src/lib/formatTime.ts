export function formatChatTimestamp(input: string | Date) {
  const messageTime = typeof input === "string" ? new Date(input) : input;
  const timeNow = new Date();

  const isSameDay =
    messageTime.getFullYear() === timeNow.getFullYear() &&
    messageTime.getMonth() === timeNow.getMonth() &&
    messageTime.getDate() === timeNow.getDate();

  if (isSameDay) {
    return messageTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const yesterday = new Date(timeNow);
  yesterday.setDate(timeNow.getDate() - 1);

  const isYesterday =
    messageTime.getFullYear() === yesterday.getFullYear() &&
    messageTime.getMonth() === yesterday.getMonth() &&
    messageTime.getDate() === yesterday.getDate();

  if (isYesterday) return "Yesterday";

  if (messageTime.getFullYear() === timeNow.getFullYear()) {
    return messageTime.toLocaleDateString([], {
      day: "2-digit",
      month: "short",
    });
  }

  return messageTime.toLocaleDateString([], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
