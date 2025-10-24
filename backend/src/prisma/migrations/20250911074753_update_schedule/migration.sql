/*
  Warnings:

  - Added the required column `show_date` to the `schedules` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "booking"."schedules" ADD COLUMN     "show_date" DATE NOT NULL;
