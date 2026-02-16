"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { InboxProvider } from "@/app/(ca)/chat/InboxProvider";
import ConversationList from "./ConversationList";

import { SearchUserModal } from "./SearchUserModal";
import { LogoutButton } from "./LogoutButton";

export default function ChatSideBarClient({
  authUserId,
  initialItems,
}: {
  authUserId: number;
  initialItems: any[];
}) {
  return (
    <InboxProvider authUserId={authUserId} initialItems={initialItems}>
      <Sidebar>
        <SidebarHeader className="text-base font-semibold">
          <div className="flex w-full items-center justify-between">
            <span>Chats</span>
            <SearchUserModal />
          </div>
        </SidebarHeader>

        <SidebarContent className="overflow-y-auto">
          <SidebarGroup>
            <SidebarGroupContent>
              <ConversationList authUserId={authUserId} />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t p-2">
          <LogoutButton />
        </SidebarFooter>
      </Sidebar>
    </InboxProvider>
  );
}
