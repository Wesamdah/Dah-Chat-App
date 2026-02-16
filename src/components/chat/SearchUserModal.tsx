// components/chat/SearchUserModal.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { findOrCreateConversationByEmail } from "@/lib/searchConverstaion/quires";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function SearchUserModal() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await findOrCreateConversationByEmail(email);

    if (result.error) {
      toast.error(result.error);
    } else if (result.conversation) {
      setOpen(false);
      setEmail("");

      router.push(
        `https://dah-chat-app.vercel.app/chat/${result.conversation.id}`,
      );
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 cursor-pointer text-red-400 transition-all hover:rotate-180 hover:text-gray-400"
        >
          <Plus className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start New Conversation</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSearch} className="space-y-4">
          <Input
            placeholder="Enter user email exactly..."
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Searching..." : "Find User"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
