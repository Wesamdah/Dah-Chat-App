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
import { Plus, UserX } from "lucide-react";
import { findOrCreateConversationByEmail } from "@/lib/searchConverstaion/quires";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function SearchUserModal() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const router = useRouter();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotFound(false);

    const result = await findOrCreateConversationByEmail(email);

    if (result.error) {
      setNotFound(true);
      toast.error("Search failed");
    } else if (result.conversation) {
      setOpen(false);
      setEmail("");
      router.push(
        `https://dah-chat-app.vercel.app/chat/${result.conversation.id}`,
      );
    }
    setLoading(false);
  };

  const resetSearch = () => {
    setNotFound(false);
    setEmail("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) setNotFound(false);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 cursor-pointer text-red-400 transition-all hover:rotate-180 hover:text-gray-400"
        >
          <Plus className="size-5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {notFound ? "User Not Found" : "Start New Conversation"}
          </DialogTitle>
        </DialogHeader>

        {!notFound ? (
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
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4 py-4 text-center">
            <div className="rounded-full bg-red-100 p-3">
              <UserX className="h-10 w-10 text-red-600" />
            </div>
            <div className="space-y-2">
              <p className="text-muted-foreground text-sm">
                We couldn't find a user with the email: <br />
                <span className="text-foreground font-semibold">{email}</span>
              </p>
            </div>
            <Button variant="outline" onClick={resetSearch} className="w-full">
              Try a different email
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
