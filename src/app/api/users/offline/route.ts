import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";
import { getAuthUser } from "../../../../../utils/auth";
import { pusher } from "../../../../../lib/pusher";

export async function POST(requset: NextRequest) {
  const authUser = await getAuthUser();

  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: authUser.id },
    data: {
      isOnline: false,
      lastSeen: new Date(),
    },
  });

  await pusher.trigger(
    "presence-users", // channel name
    "status-changed", // event name
    { userId: authUser.id, lastSeen: new Date() } // payload
  );

  return NextResponse.json({ status: "offline" });
}
