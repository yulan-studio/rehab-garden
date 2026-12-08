import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { beijingDayStart } from "@/lib/beijing-time";

export async function POST(request: Request) {
  const viewer = await getCurrentUser();
  if (!viewer?.permissions.some((item) => item.permission === "RECORD_FEELINGS")) return NextResponse.json({ error: "没有记录身体感受的权限" }, { status: 403 });
  const body = await request.json() as { pain?: number; fatigue?: string; mood?: string; note?: string };
  if (typeof body.pain !== "number" || body.pain < 0 || body.pain > 10) {
    return NextResponse.json({ error: "疼痛程度必须是 0 到 10" }, { status: 400 });
  }

  const user = await prisma.user.upsert({
    where: { id: "demo-patient" },
    update: {},
    create: { id: "demo-patient", name: "妈妈", relationship: "patient", displayName: "妈妈", role: "PATIENT" },
  });
  const log = await prisma.moodLog.upsert({
    where: { userId_date: { userId: user.id, date: beijingDayStart() } },
    update: { pain: body.pain, fatigue: body.fatigue, mood: body.mood, note: body.note },
    create: { userId: user.id, date: beijingDayStart(), pain: body.pain, fatigue: body.fatigue, mood: body.mood, note: body.note },
  });
  for (const userId of ["family-daughter", "family-husband", "clinician-main"]) {
    await prisma.moodLogShare.upsert({ where: { moodLogId_userId: { moodLogId: log.id, userId } }, update: {}, create: { moodLogId: log.id, userId, canView: true } });
  }

  return NextResponse.json({ id: log.id, saved: true });
}

export async function GET() {
  const viewer = await getCurrentUser();
  if (!viewer) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const logs = await prisma.moodLog.findMany({ where: { userId: "demo-patient", date: beijingDayStart(), OR: [{ userId: viewer.id }, { shares: { some: { userId: viewer.id, canView: true } } }] }, orderBy: { date: "desc" } });
  return NextResponse.json({ logs });
}

export async function PATCH(request: Request) {
  const viewer = await getCurrentUser();
  if (viewer?.id !== "demo-patient") return NextResponse.json({ error: "只有妈妈可以调整身体状态分享设置" }, { status: 403 });
  const body = await request.json() as { shares?: Record<string, boolean> };
  if (!body.shares) return NextResponse.json({ error: "缺少分享设置" }, { status: 400 });
  const log = await prisma.moodLog.findUnique({ where: { userId_date: { userId: "demo-patient", date: beijingDayStart() } } });
  if (!log) return NextResponse.json({ error: "请先保存一次身体状态" }, { status: 400 });
  for (const userId of ["family-daughter", "family-husband", "clinician-main"]) {
    await prisma.moodLogShare.upsert({ where: { moodLogId_userId: { moodLogId: log.id, userId } }, update: { canView: body.shares[userId] === true }, create: { moodLogId: log.id, userId, canView: body.shares[userId] === true } });
  }
  return NextResponse.json({ saved: true });
}
