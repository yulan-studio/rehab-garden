-- CreateTable
CREATE TABLE `MoodLogShare` (
    `id` VARCHAR(191) NOT NULL,
    `canView` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `moodLogId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,

    INDEX `MoodLogShare_userId_canView_idx`(`userId`, `canView`),
    UNIQUE INDEX `MoodLogShare_moodLogId_userId_key`(`moodLogId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MoodLogShare` ADD CONSTRAINT `MoodLogShare_moodLogId_fkey` FOREIGN KEY (`moodLogId`) REFERENCES `MoodLog`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MoodLogShare` ADD CONSTRAINT `MoodLogShare_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
