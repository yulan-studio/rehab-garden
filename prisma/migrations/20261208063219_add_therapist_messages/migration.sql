-- CreateTable
CREATE TABLE `TherapistMessage` (
    `id` VARCHAR(191) NOT NULL,
    `content` VARCHAR(240) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `authorId` VARCHAR(191) NOT NULL,
    `recipientId` VARCHAR(191) NOT NULL,

    INDEX `TherapistMessage_authorId_recipientId_createdAt_idx`(`authorId`, `recipientId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `TherapistMessage` ADD CONSTRAINT `TherapistMessage_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TherapistMessage` ADD CONSTRAINT `TherapistMessage_recipientId_fkey` FOREIGN KEY (`recipientId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
