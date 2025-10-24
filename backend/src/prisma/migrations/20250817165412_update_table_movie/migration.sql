/*
  Warnings:

  - You are about to drop the column `description` on the `movies` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `movies` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `movies` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[slug_vi]` on the table `movies` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug_en]` on the table `movies` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `country_code` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `description_en` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `description_vi` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug_en` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug_vi` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title_en` to the `movies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title_vi` to the `movies` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "content"."movies_slug_key";

-- AlterTable
ALTER TABLE "content"."movies" DROP COLUMN "description",
DROP COLUMN "slug",
DROP COLUMN "title",
ADD COLUMN     "country_code" VARCHAR(100) NOT NULL,
ADD COLUMN     "description_en" VARCHAR(500) NOT NULL,
ADD COLUMN     "description_vi" VARCHAR(500) NOT NULL,
ADD COLUMN     "slug_en" VARCHAR(150) NOT NULL,
ADD COLUMN     "slug_vi" VARCHAR(150) NOT NULL,
ADD COLUMN     "title_en" VARCHAR(100) NOT NULL,
ADD COLUMN     "title_vi" VARCHAR(100) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "movies_slug_vi_key" ON "content"."movies"("slug_vi");

-- CreateIndex
CREATE UNIQUE INDEX "movies_slug_en_key" ON "content"."movies"("slug_en");
