-- AlterTable
ALTER TABLE `user` ADD COLUMN `displayName` VARCHAR(191) NULL,
    ADD COLUMN `relationship` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `UserPermission` (
    `id` VARCHAR(191) NOT NULL,
    `permission` ENUM('VIEW_TASKS', 'COMPLETE_TASKS', 'RECORD_FEELINGS', 'VIEW_FAMILY_MESSAGES', 'SEND_ENCOURAGEMENT', 'SUBMIT_EXERCISE_SUGGESTION', 'VIEW_PROGRESS', 'CREATE_OFFICIAL_EXERCISE', 'APPROVE_EXERCISE') NOT NULL,
    `userId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `UserPermission_userId_permission_key`(`userId`, `permission`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ExerciseSuggestion` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `authorId` VARCHAR(191) NOT NULL,
    `patientId` VARCHAR(191) NOT NULL,

    INDEX `ExerciseSuggestion_patientId_status_idx`(`patientId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `UserPermission` ADD CONSTRAINT `UserPermission_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ExerciseSuggestion` ADD CONSTRAINT `ExerciseSuggestion_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ExerciseSuggestion` ADD CONSTRAINT `ExerciseSuggestion_patientId_fkey` FOREIGN KEY (`patientId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
