/*
  Warnings:

  - A unique constraint covering the columns `[inviteCode]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `User` ADD COLUMN `inviteCode` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `User_inviteCode_key` ON `User`(`inviteCode`);
