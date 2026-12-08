import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user?.permissions.some((item) => item.permission === "CREATE_OFFICIAL_EXERCISE")) return NextResponse.json({ error: "没有创建正式康复练习的权限" }, { status: 403 });
  const body = await request.json() as { title?: string; description?: string; duration?: string; difficulty?: string };
  const title = body.title?.trim(); const description = body.description?.trim();
  if (!title || !description || !body.duration || !body.difficulty) return NextResponse.json({ error: "请填写完整的练习信息" }, { status: 400 });
  const exercise = await prisma.exercise.create({ data: { title, description, duration: body.duration, difficulty: body.difficulty, icon: "🌿", points: 0 } });
  return NextResponse.json({ exercise }, { status: 201 });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user?.permissions.some((item) => item.permission === "CREATE_OFFICIAL_EXERCISE")) return NextResponse.json({ error: "没有查看正式康复练习的权限" }, { status: 403 });
  const exercises = await prisma.exercise.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ exercises });
}
