import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { JWTPayload } from "./types";

const JWT_SECRET = process.env.JWT_SECRET!;

export async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  try {
    const userPayload = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return userPayload;
  } catch (error) {
    return null;
  }
}
