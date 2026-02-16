import { redirect } from "next/navigation";
import { getAuthUser } from "../../../utils/auth";
import { getInbox } from "@/lib/chat/queries";
import ChatSideBarClient from "./ChatSideBarClient";

export default async function ChatSideBar() {
  const authUser = await getAuthUser();

  if (!authUser) {
    redirect("/login");
  }

  const inbox = await getInbox(authUser.id);

  return <ChatSideBarClient authUserId={authUser.id} initialItems={inbox} />;
}
