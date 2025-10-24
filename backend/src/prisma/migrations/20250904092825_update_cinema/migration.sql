/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `cinemas` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `cinemas` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "booking"."cinemas" ADD COLUMN     "slug" VARCHAR(150) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "cinemas_slug_key" ON "booking"."cinemas"("slug");
