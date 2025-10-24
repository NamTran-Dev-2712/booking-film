/*
  Warnings:

  - You are about to drop the column `isFull` on the `schedules` table. All the data in the column will be lost.
  - You are about to drop the column `totalSeat` on the `schedules` table. All the data in the column will be lost.
  - You are about to drop the column `totalSeatBooked` on the `schedules` table. All the data in the column will be lost.
  - You are about to drop the column `is_booked` on the `seats` table. All the data in the column will be lost.
  - Added the required column `status` to the `schedules` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_seat` to the `schedules` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "booking"."ScheduleStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- AlterTable
ALTER TABLE "booking"."schedules" DROP COLUMN "isFull",
DROP COLUMN "totalSeat",
DROP COLUMN "totalSeatBooked",
ADD COLUMN     "is_delete" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_full" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "status" "booking"."ScheduleStatus" NOT NULL,
ADD COLUMN     "total_seat" INTEGER NOT NULL,
ADD COLUMN     "total_seat_booked" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "booking"."seats" DROP COLUMN "is_booked";
