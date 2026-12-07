import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await prisma.user.upsert({ where: { id: "demo-patient" }, update: {}, create: { id: "demo-patient", name: "妈妈", relationship: "patient", displayName: "妈妈", role: "PATIENT" } });
  const messages = await prisma.$queryRaw<Array<{ id: string; author: string; content: string; createdAt: Date }>>(Prisma.sql`SELECT id, author, content, createdAt FROM FamilyMessage WHERE userId = ${"demo-patient"} ORDER BY createdAt DESC LIMIT 10`);
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const body = await request.json() as { author?: string; content?: string };
  const author = body.author?.trim().slice(0, 40) || "家人";
  const content = body.content?.trim();
  if (!content || content.length > 240) {
    return NextResponse.json({ error: "留言不能为空，且不能超过 240 个字" }, { status: 400 });
  }

  try {
    await prisma.user.upsert({ where: { id: "demo-patient" }, update: {}, create: { id: "demo-patient", name: "妈妈", relationship: "patient", displayName: "妈妈", role: "PATIENT" } });
    const id = crypto.randomUUID();
    await prisma.$executeRaw(Prisma.sql`INSERT INTO FamilyMessage (id, author, content, createdAt, userId) VALUES (${id}, ${author}, ${content}, ${new Date()}, ${"demo-patient"})`);
    const [message] = await prisma.$queryRaw<Array<{ id: string; author: string; content: string; createdAt: Date }>>(Prisma.sql`SELECT id, author, content, createdAt FROM FamilyMessage WHERE id = ${id}`);
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("Family message save failed:", error);
    return NextResponse.json({ error: "数据库保存失败", detail: process.env.NODE_ENV === "development" ? String(error) : undefined }, { status: 500 });
  }
}
