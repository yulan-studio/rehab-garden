import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const viewer = await getCurrentUser();
  if (viewer?.id !== "family-daughter") return NextResponse.json({ error: "只有女儿可以查看康复历史" }, { status: 403 });
  const moods = await prisma.moodLog.findMany({ where: { userId: "demo-patient", shares: { some: { userId: viewer.id, canView: true } } }, orderBy: { date: "desc" } });
  const tasks = await prisma.dailyTask.findMany({ where: { userId: "demo-patient" }, include: { exercise: true }, orderBy: [{ date: "desc" }, { exercise: { createdAt: "asc" } }] });
  const dates = new Set([...moods.map((item) => item.date.toISOString()), ...tasks.map((item) => item.date.toISOString())]);
  return NextResponse.json({ history: Array.from(dates).sort().reverse().map((date) => ({ date, mood: moods.find((item) => item.date.toISOString() === date) ?? null, tasks: tasks.filter((item) => item.date.toISOString() === date).map((item) => ({ title: item.exercise.title, completed: item.completed })) })) });
}
