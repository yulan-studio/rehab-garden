-- 将从 Windows MySQL 导入的 Prisma 业务表统一为 schema.prisma 中的大小写。
-- 请先备份 Railway 数据库，并确认这些小写表名确实存在。
-- _prisma_migrations 是 Prisma 内部表，保持原样，不要重命名。

RENAME TABLE
  `user` TO `User`,
  `exercise` TO `Exercise`,
  `dailytask` TO `DailyTask`,
  `moodlog` TO `MoodLog`,
  `pointentry` TO `PointEntry`,
  `familymessage` TO `FamilyMessage`,
  `therapistmessage` TO `TherapistMessage`,
  `userpermission` TO `UserPermission`,
  `exercisesuggestion` TO `ExerciseSuggestion`,
  `session` TO `Session`,
  `invitelink` TO `InviteLink`,
  `moodlogshare` TO `MoodLogShare`;
