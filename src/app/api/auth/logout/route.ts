import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { getAuthUser } from "../../../../../utils/auth";
import { pusher } from "../../../../../lib/pusher";

export async function POST() {
  try {
    const authUser = await getAuthUser();

    if (authUser) {
      const now = new Date();

      //1. Update the user's status in the database to Offline and set lastSeen
      await prisma.user.update({
        where: { id: authUser.id },
        data: {
          isOnline: false,
          lastSeen: now,
        },
      });

      //2. Notify other users about the status change via Pusher
      await pusher.trigger(
        `private-user-${authUser.id}-presence`,
        "presence-updated",
        {
          userId: authUser.id,
          isOnline: false,
          lastSeen: now.toISOString(),
        },
      );
    }

    const response = NextResponse.json(
      { message: "Logout successful" },
      { status: 200 },
    );

    // 3. Clear the authentication cookie to log the user out
    response.cookies.set("auth_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Logout Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
