/*
  Warnings:

  - A unique constraint covering the columns `[schedule_id,seat_id]` on the table `seat_booked_schedule` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "transaction"."TransactionStatus" ADD VALUE 'EXPIRED';

-- AlterTable
ALTER TABLE "transaction"."transactions" ADD COLUMN     "holdExpiresAt" TIMESTAMP(3),
ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "transaction"."seat_holds" (
    "id" SERIAL NOT NULL,
    "scheduleId" INTEGER NOT NULL,
    "seatId" INTEGER NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seat_holds_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "seat_holds_expiresAt_idx" ON "transaction"."seat_holds"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "seat_holds_scheduleId_seatId_key" ON "transaction"."seat_holds"("scheduleId", "seatId");

-- CreateIndex
CREATE UNIQUE INDEX "seat_booked_schedule_schedule_id_seat_id_key" ON "booking"."seat_booked_schedule"("schedule_id", "seat_id");
