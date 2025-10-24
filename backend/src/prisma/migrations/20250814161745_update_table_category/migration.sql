/*
  Warnings:

  - You are about to drop the column `name` on the `categories` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `categories` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name_vi]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name_en]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug_vi]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug_en]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name_en` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name_vi` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug_en` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug_vi` to the `categories` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "content"."categories_name_key";

-- DropIndex
DROP INDEX "content"."categories_slug_key";

-- AlterTable
ALTER TABLE "content"."categories" DROP COLUMN "name",
DROP COLUMN "slug",
ADD COLUMN     "name_en" VARCHAR(100) NOT NULL,
ADD COLUMN     "name_vi" VARCHAR(100) NOT NULL,
ADD COLUMN     "slug_en" VARCHAR(150) NOT NULL,
ADD COLUMN     "slug_vi" VARCHAR(150) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_vi_key" ON "content"."categories"("name_vi");

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_en_key" ON "content"."categories"("name_en");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_vi_key" ON "content"."categories"("slug_vi");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_en_key" ON "content"."categories"("slug_en");
