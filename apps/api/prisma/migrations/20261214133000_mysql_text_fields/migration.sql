-- Widen long copy fields for MySQL VARCHAR(191) defaults (Prisma P2000).
ALTER TABLE `Category` MODIFY `description` TEXT NOT NULL;
ALTER TABLE `Category` MODIFY `descriptionAr` TEXT NULL;
ALTER TABLE `Category` MODIFY `descriptionRu` TEXT NULL;
ALTER TABLE `Category` MODIFY `imageUrl` TEXT NULL;

ALTER TABLE `Product` MODIFY `description` TEXT NOT NULL;
ALTER TABLE `Product` MODIFY `descriptionAr` TEXT NULL;
ALTER TABLE `Product` MODIFY `descriptionRu` TEXT NULL;
ALTER TABLE `Product` MODIFY `fabricDetails` TEXT NOT NULL;

ALTER TABLE `ProductImage` MODIFY `url` TEXT NOT NULL;
ALTER TABLE `ProductImage` MODIFY `alt` TEXT NOT NULL;

ALTER TABLE `Fabric` MODIFY `description` TEXT NULL;
ALTER TABLE `Fabric` MODIFY `imageUrl` TEXT NULL;

ALTER TABLE `CmsPage` MODIFY `body` TEXT NOT NULL;
ALTER TABLE `CmsPage` MODIFY `bodyAr` TEXT NULL;
ALTER TABLE `CmsPage` MODIFY `bodyRu` TEXT NULL;
