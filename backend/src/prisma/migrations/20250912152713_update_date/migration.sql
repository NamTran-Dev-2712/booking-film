/*
  Warnings:

  - You are about to drop the column `show_date` on the `schedules` table. All the data in the column will be lost.
  - Added the required column `date_vn` to the `schedules` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "booking"."schedules" DROP COLUMN "show_date",
ADD COLUMN     "date_vn" VARCHAR(100) NOT NULL;
