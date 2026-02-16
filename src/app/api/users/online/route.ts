import { NextResponse, NextRequest } from "next/server";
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
      isOnline: true,
    },
  });

  await pusher.trigger(
    "presence-users", // channel name
    "user:online", // event name
    { userId: authUser.id } // payload
  );

  return NextResponse.json({ status: "online" });
}
