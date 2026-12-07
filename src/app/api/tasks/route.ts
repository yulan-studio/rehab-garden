import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const defaultExercises = [
  { title: "脚踝活动", description: "轻轻活动脚踝，帮助身体醒来", icon: "🦶", points: 2 },
  { title: "坐姿深呼吸", description: "慢慢吸气，再慢慢呼气", icon: "🌿", points: 2 },
  { title: "短距离走动", description: "按照治疗师允许的范围走一小段", icon: "🚶", points: 3 },
];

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
  const user = await getPatient();
  const date = dayStart();

  for (const item of defaultExercises) {
    const exercise = await prisma.exercise.upsert({
      where: { id: `default-${item.title}` },
      update: item,
      create: { id: `default-${item.title}`, ...item },
    });
    await prisma.dailyTask.upsert({
      where: { userId_exerciseId_date: { userId: user.id, exerciseId: exercise.id, date } },
      update: {},
      create: { userId: user.id, exerciseId: exercise.id, date },
    });
  }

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
