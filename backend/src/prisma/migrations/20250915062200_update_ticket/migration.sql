/*
  Warnings:

  - Added the required column `status` to the `tickets` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "booking"."TicketStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DELETED');

-- AlterTable
ALTER TABLE "booking"."tickets" ADD COLUMN     "status" "booking"."TicketStatus" NOT NULL;
