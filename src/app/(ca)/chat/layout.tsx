import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import ChatSideBar from "@/components/chat/ChatSideBar";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function layout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <ChatSideBar />

      <main className="min-h-screen flex-1">
        {/* For moblie view */}
        <div className="p-2 md:hidden">
          <SidebarTrigger />
        </div>
        {children}
      </main>
    </SidebarProvider>
  );
}
