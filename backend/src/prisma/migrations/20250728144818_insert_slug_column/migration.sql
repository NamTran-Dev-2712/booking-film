/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `manufacturers` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `movies` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `participants` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `manufacturers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `participants` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "content"."categories" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "content"."manufacturers" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "content"."movies" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "content"."participants" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "content"."categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "manufacturers_slug_key" ON "content"."manufacturers"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "movies_slug_key" ON "content"."movies"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "participants_slug_key" ON "content"."participants"("slug");
