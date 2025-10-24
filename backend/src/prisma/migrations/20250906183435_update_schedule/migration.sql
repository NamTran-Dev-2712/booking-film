/*
  Warnings:

  - You are about to drop the column `release_date` on the `schedules` table. All the data in the column will be lost.
  - You are about to drop the column `release_time` on the `schedules` table. All the data in the column will be lost.
  - Added the required column `release_date_time` to the `schedules` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "booking"."schedules" DROP COLUMN "release_date",
DROP COLUMN "release_time",
ADD COLUMN     "release_date_time" TIMESTAMP(3) NOT NULL;
