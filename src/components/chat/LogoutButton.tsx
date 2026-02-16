"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { getPusherClient } from "../../../lib/pusher-client";

export function LogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setError(null);
    try {
      const res = await fetch(
        "https://dah-chat-app.vercel.app/api/auth/logout",
        { method: "POST" },
      );
      if (res.ok) {
        const pusher = getPusherClient();
        pusher?.disconnect();
        router.push("/login");
        router.refresh();
      } else {
        setError("Failed to log out. Please try again.");
      }
    } catch (err) {
      setError("An error occurred while logging out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <AlertDialog onOpenChange={(open) => !open && setError(null)}>
      <AlertDialogTrigger asChild>
        <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-red-500 transition-colors outline-none hover:cursor-pointer hover:bg-red-50 hover:text-red-600">
          <LogOut className="size-4" />
          <span>Logout</span>
        </button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to log out? You won't be able to see your
            messages until you log back in.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <div className="mt-2 rounded border border-red-100 bg-red-50 p-2 text-sm text-red-500">
            {error}
          </div>
        )}

        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel disabled={isLoggingOut}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleLogout();
            }}
            className="bg-red-500 text-white hover:bg-red-600"
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Confirm Logout"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
