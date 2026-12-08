import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
const allowed = new Set(["family-daughter", "clinician-main"]);
const other = (id: string) => id === "family-daughter" ? "clinician-main" : "family-daughter";
export async function GET() { const user = await getCurrentUser(); if (!user || !allowed.has(user.id)) return NextResponse.json({ error: "没有查看这组留言的权限" }, { status: 403 }); const messages = await prisma.$queryRaw<Array<{ id: string; content: string; createdAt: Date; authorId: string }>>(Prisma.sql`SELECT id, content, createdAt, authorId FROM TherapistMessage WHERE (authorId = ${user.id} AND recipientId = ${other(user.id)}) OR (authorId = ${other(user.id)} AND recipientId = ${user.id}) ORDER BY createdAt DESC LIMIT 50`); return NextResponse.json({ messages }); }
export async function POST(request: Request) { const user = await getCurrentUser(); if (!user || !allowed.has(user.id)) return NextResponse.json({ error: "没有发送这组留言的权限" }, { status: 403 }); const body = await request.json() as { content?: string }; const content = body.content?.trim(); if (!content) return NextResponse.json({ error: "请输入留言内容" }, { status: 400 }); const id = randomUUID(); await prisma.$executeRaw(Prisma.sql`INSERT INTO TherapistMessage (id, content, createdAt, authorId, recipientId) VALUES (${id}, ${content.slice(0, 240)}, ${new Date()}, ${user.id}, ${other(user.id)})`); const [message] = await prisma.$queryRaw<Array<{ id: string; content: string; createdAt: Date; authorId: string }>>(Prisma.sql`SELECT id, content, createdAt, authorId FROM TherapistMessage WHERE id = ${id}`); return NextResponse.json({ message }); }
