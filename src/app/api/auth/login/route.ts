import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json() as { inviteCode?: string };
  const inviteCode = body.inviteCode?.trim().toUpperCase();
  if (!inviteCode) return NextResponse.json({ error: "请输入邀请码" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { inviteCode }, include: { permissions: true } });
  if (!user) return NextResponse.json({ error: "邀请码不正确" }, { status: 401 });

  const session = await createSession(user.id);
  const response = NextResponse.json({ user: { id: user.id, name: user.name, displayName: user.displayName, role: user.role, permissions: user.permissions.map((item) => item.permission) } });
  response.cookies.set(SESSION_COOKIE, session.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", expires: session.expiresAt, path: "/" });
  return response;
}
