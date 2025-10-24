/*
  Warnings:

  - You are about to drop the column `subtitle` on the `schedules` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "content"."MovieType" AS ENUM ('TWO_D_MOVIE', 'THREE_D_MOVIE');

-- CreateEnum
CREATE TYPE "content"."SubType" AS ENUM ('DUBBING', 'VIETSUB');

-- AlterTable
ALTER TABLE "booking"."schedules" DROP COLUMN "subtitle";

-- AlterTable
ALTER TABLE "content"."categories" ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "content"."manufacturers" ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "content"."movies" ADD COLUMN     "movie_type" "content"."MovieType" NOT NULL DEFAULT 'TWO_D_MOVIE',
ADD COLUMN     "sub_type" "content"."SubType" NOT NULL DEFAULT 'DUBBING';

-- DropEnum
DROP TYPE "booking"."SubtitleType";
