import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, hashSessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json() as { inviteCode?: string; inviteToken?: string };
  const inviteCode = body.inviteCode?.trim().toUpperCase();
  let user = body.inviteToken ? (await prisma.inviteLink.findUnique({ where: { tokenHash: hashSessionToken(body.inviteToken) }, include: { user: { include: { permissions: true } } } }))?.user : null;
  if (body.inviteToken) {
    const link = await prisma.inviteLink.findUnique({ where: { tokenHash: hashSessionToken(body.inviteToken) } });
    if (!link || link.revokedAt) return NextResponse.json({ error: "登录链接已失效" }, { status: 401 });
  }
  if (!user && !inviteCode) return NextResponse.json({ error: "请输入邀请码或登录链接" }, { status: 400 });

  if (!user && inviteCode) user = await prisma.user.findUnique({ where: { inviteCode }, include: { permissions: true } });
  if (!user) return NextResponse.json({ error: "邀请码不正确" }, { status: 401 });

  const session = await createSession(user.id);
  const response = NextResponse.json({ user: { id: user.id, name: user.name, displayName: user.displayName, role: user.role, permissions: user.permissions.map((item) => item.permission) } });
  response.cookies.set(SESSION_COOKIE, session.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", expires: session.expiresAt, path: "/" });
  return response;
}
