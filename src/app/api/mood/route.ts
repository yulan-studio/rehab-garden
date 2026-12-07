import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function dayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export async function POST(request: Request) {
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
    where: { userId_date: { userId: user.id, date: dayStart() } },
    update: { pain: body.pain, fatigue: body.fatigue, mood: body.mood, note: body.note },
    create: { userId: user.id, date: dayStart(), pain: body.pain, fatigue: body.fatigue, mood: body.mood, note: body.note },
  });

  return NextResponse.json({ id: log.id, saved: true });
}
