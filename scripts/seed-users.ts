import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(process.env.DATABASE_URL!) });

const users: Array<{ id: string; name: string; displayName: string; relationship: string; inviteCode: string; role: "PATIENT" | "FAMILY" | "CLINICIAN" | "SUPER_ADMIN"; permissions: string[] }> = [
  { id: "demo-patient", name: "妈妈", displayName: "妈妈", relationship: "patient", inviteCode: "MOM-001", role: "PATIENT" as const, permissions: ["VIEW_TASKS", "COMPLETE_TASKS", "RECORD_FEELINGS", "VIEW_FAMILY_MESSAGES"] },
  { id: "family-daughter", name: "女儿", displayName: "女儿", relationship: "daughter", inviteCode: "DAUGHTER-001", role: "FAMILY" as const, permissions: ["SEND_ENCOURAGEMENT", "SUBMIT_EXERCISE_SUGGESTION", "VIEW_PROGRESS", "VIEW_FEELINGS", "VIEW_FAMILY_MESSAGES"] },
  { id: "family-husband", name: "爸爸", displayName: "爸爸", relationship: "husband", inviteCode: "DAD-001", role: "FAMILY" as const, permissions: ["SEND_ENCOURAGEMENT", "SUBMIT_EXERCISE_SUGGESTION", "VIEW_PROGRESS", "VIEW_FEELINGS", "VIEW_FAMILY_MESSAGES"] },
  { id: "clinician-main", name: "治疗师", displayName: "治疗师", relationship: "clinician", inviteCode: "THERAPIST-001", role: "CLINICIAN" as const, permissions: ["CREATE_OFFICIAL_EXERCISE", "APPROVE_EXERCISE", "VIEW_PROGRESS", "VIEW_FEELINGS", "VIEW_FAMILY_MESSAGES"] },
];

const bootstrapAdminCode = process.env.SUPER_ADMIN_BOOTSTRAP_CODE?.trim();
if (bootstrapAdminCode) {
  users.push({ id: "super-admin", name: "超级管理员", displayName: "超级管理员", relationship: "admin", inviteCode: bootstrapAdminCode, role: "SUPER_ADMIN" as const, permissions: ["VIEW_PROGRESS", "VIEW_FEELINGS", "VIEW_FAMILY_MESSAGES", "CREATE_OFFICIAL_EXERCISE", "APPROVE_EXERCISE"] });
}

async function main() {
  for (const item of users) {
    const user = await prisma.user.upsert({
      where: { id: item.id },
      update: { name: item.name, displayName: item.displayName, relationship: item.relationship, inviteCode: item.inviteCode, role: item.role },
      create: { id: item.id, name: item.name, displayName: item.displayName, relationship: item.relationship, inviteCode: item.inviteCode, role: item.role },
    });
    for (const permission of item.permissions) {
      await prisma.userPermission.upsert({
        where: { userId_permission: { userId: user.id, permission: permission as never } },
        update: {},
        create: { userId: user.id, permission: permission as never },
      });
    }
  }
  console.log(bootstrapAdminCode ? "已创建/更新用户、权限及临时配置的超级管理员。" : "已创建/更新妈妈、女儿、爸爸、治疗师及对应权限；未配置超级管理员。");
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
