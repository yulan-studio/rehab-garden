import { NextResponse } from "next/server";
import { deleteCurrentSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST() {
  await deleteCurrentSession();
  const response = NextResponse.json({ loggedOut: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
