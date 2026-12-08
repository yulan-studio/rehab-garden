import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function dayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

async function getPatient() {
  return prisma.user.upsert({
    where: { id: "demo-patient" },
    update: {},
    create: { id: "demo-patient", name: "妈妈", relationship: "patient", displayName: "妈妈", role: "PATIENT" },
  });
}

export async function GET() {
  const viewer = await getCurrentUser();
  if (!viewer) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const user = await getPatient();
  const date = dayStart();

  const tasks = await prisma.dailyTask.findMany({
    where: { userId: user.id, date },
    include: { exercise: true },
    orderBy: { exercise: { createdAt: "asc" } },
  });

  return NextResponse.json({
    user: { id: user.id, name: user.name },
    tasks: tasks.map((task) => ({
      id: task.id,
      title: task.exercise.title,
      detail: task.exercise.description,
      icon: task.exercise.icon,
      points: task.exercise.points,
      completed: task.completed,
    })),
  });
}

export async function POST(request: Request) {
  const viewer = await getCurrentUser();
  if (!viewer?.permissions.some((item) => item.permission === "COMPLETE_TASKS")) return NextResponse.json({ error: "只有妈妈可以记录训练完成情况" }, { status: 403 });
  const body = await request.json() as { taskId?: string; completed?: boolean };
  if (!body.taskId || typeof body.completed !== "boolean") {
    return NextResponse.json({ error: "taskId 和 completed 是必需的" }, { status: 400 });
  }

  const task = await prisma.dailyTask.findUnique({ where: { id: body.taskId }, include: { exercise: true } });
  if (!task) return NextResponse.json({ error: "找不到康复任务" }, { status: 404 });

  const updated = await prisma.dailyTask.update({
    where: { id: task.id },
    data: { completed: body.completed, completedAt: body.completed ? new Date() : null },
  });

  if (body.completed) {
    await prisma.pointEntry.create({ data: { userId: task.userId, points: task.exercise.points, reason: `完成：${task.exercise.title}` } });
  }

  return NextResponse.json({ id: updated.id, completed: updated.completed });
}
