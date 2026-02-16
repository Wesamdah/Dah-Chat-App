import prisma from "../../../../../lib/prisma";
import { getAuthUser } from "../../../../../utils/auth";
import { redirect } from "next/navigation";
import ChatRoom from "../ChatRoom";

export default async function ChatConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const authUser = await getAuthUser();

  if (!authUser) redirect("/login");

  const { id } = await params;
  const conversationId = Number(id);

  if (!conversationId) redirect("/chat");

  const selectedConversation = await prisma.conversation.findUnique({
    where: {
      id: conversationId,
    },
    include: {
      users: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!selectedConversation) return redirect("/chat");

  const isMember = selectedConversation.users.some(
    (user) => user.userId === authUser.id,
  );

  if (!isMember) redirect("/chat");

  const peerUser =
    selectedConversation.users.find((u) => u.userId !== authUser.id)?.user ??
    null;

  return (
    <ChatRoom
      authUserId={authUser.id}
      conversationId={conversationId}
      peerUser={peerUser}
    />
  );
}
