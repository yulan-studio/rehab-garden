import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashSessionToken, requireInviteManager } from "@/lib/auth";

const allowedTargets = ["demo-patient", "family-daughter", "family-husband", "clinician-main"];

export async function GET() {
  const manager = await requireInviteManager();
  if (!manager) return NextResponse.json({ error: "没有邀请链接管理权限" }, { status: 403 });
  const links = await prisma.inviteLink.findMany({ where: { revokedAt: null, userId: { in: allowedTargets } }, include: { user: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ links: links.map((link) => ({ id: link.id, userId: link.userId, name: link.user.displayName ?? link.user.name, createdAt: link.createdAt })) });
}

export async function POST(request: Request) {
  const manager = await requireInviteManager();
  if (!manager) return NextResponse.json({ error: "没有邀请链接管理权限" }, { status: 403 });
  const body = await request.json() as { userId?: string };
  if (!body.userId || !allowedTargets.includes(body.userId)) return NextResponse.json({ error: "只能为现有身份生成链接" }, { status: 400 });

  await prisma.inviteLink.updateMany({ where: { userId: body.userId, revokedAt: null }, data: { revokedAt: new Date() } });
  const token = randomBytes(32).toString("hex");
  const link = await prisma.inviteLink.create({ data: { tokenHash: hashSessionToken(token), userId: body.userId, createdById: manager.id, label: "长期家庭登录链接" } });
  const loginUrl = new URL(`/login?invite=${token}`, request.url).toString();
  return NextResponse.json({ id: link.id, userId: link.userId, loginUrl, token }, { status: 201 });
}
