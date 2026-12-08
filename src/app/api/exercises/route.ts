import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function dayStart() { const date = new Date(); date.setHours(0, 0, 0, 0); return date; }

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
  const today = dayStart();
  const exercises = await prisma.exercise.findMany({ include: { dailyTasks: { select: { id: true }, where: { userId: "demo-patient", date: today } }, _count: { select: { dailyTasks: true } } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ exercises: exercises.map(({ dailyTasks, _count, ...exercise }) => ({ ...exercise, selectedToday: dailyTasks.length > 0, hasHistory: _count.dailyTasks > 0 })) });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user?.permissions.some((item) => item.permission === "CREATE_OFFICIAL_EXERCISE")) return NextResponse.json({ error: "没有删除正式康复练习的权限" }, { status: 403 });
  const body = await request.json() as { id?: string };
  if (!body.id) return NextResponse.json({ error: "缺少训练项目 id" }, { status: 400 });
  const exercise = await prisma.exercise.findUnique({ where: { id: body.id }, include: { dailyTasks: { select: { id: true } } } });
  if (!exercise) return NextResponse.json({ error: "找不到训练项目" }, { status: 404 });
  if (exercise.dailyTasks.length > 0) return NextResponse.json({ error: "这个训练已经出现在历史记录中，只能停用，不能彻底删除" }, { status: 409 });
  await prisma.exercise.delete({ where: { id: body.id } });
  return NextResponse.json({ deleted: true, id: body.id });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user?.permissions.some((item) => item.permission === "CREATE_OFFICIAL_EXERCISE")) return NextResponse.json({ error: "没有修改正式康复练习的权限" }, { status: 403 });
  const body = await request.json() as { id?: string; selectedToday?: boolean };
  if (!body.id || typeof body.selectedToday !== "boolean") return NextResponse.json({ error: "缺少训练项目或每日计划状态" }, { status: 400 });
  const exercise = await prisma.exercise.findUnique({ where: { id: body.id } });
  if (!exercise || !exercise.active) return NextResponse.json({ error: "这个训练项目当前不可用" }, { status: 404 });
  const patientId = "demo-patient"; const date = dayStart();
  if (body.selectedToday) {
    const selected = await prisma.dailyTask.count({ where: { userId: patientId, date } });
    if (selected >= 3) return NextResponse.json({ error: "每天最多选择 3 个康复练习" }, { status: 409 });
    await prisma.dailyTask.upsert({ where: { userId_exerciseId_date: { userId: patientId, exerciseId: body.id, date } }, update: {}, create: { userId: patientId, exerciseId: body.id, date } });
  } else {
    await prisma.dailyTask.deleteMany({ where: { userId: patientId, exerciseId: body.id, date } });
  }
  return NextResponse.json({ id: body.id, selectedToday: body.selectedToday });
}
