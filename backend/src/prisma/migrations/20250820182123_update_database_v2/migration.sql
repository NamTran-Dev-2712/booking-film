/*
  Warnings:

  - You are about to drop the column `ticket_id` on the `transaction_tickets` table. All the data in the column will be lost.
  - Added the required column `totalSeat` to the `schedules` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ticket_type` to the `tickets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `transaction_tickets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ticketType` to the `transaction_tickets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `movie_snapshot_id` to the `transactions` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "booking"."Day" AS ENUM ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY');

-- CreateEnum
CREATE TYPE "booking"."TicketType" AS ENUM ('CHILDREN', 'ADULT', 'STUDENT');

-- AlterEnum
ALTER TYPE "booking"."SeatType" ADD VALUE 'UNAVAILABLE';

-- DropForeignKey
ALTER TABLE "transaction"."transaction_tickets" DROP CONSTRAINT "transaction_tickets_ticket_id_fkey";

-- AlterTable
ALTER TABLE "booking"."cinemas" ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "booking"."schedules" ADD COLUMN     "isFull" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "totalSeat" INTEGER NOT NULL,
ADD COLUMN     "totalSeatBooked" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "booking"."tickets" ADD COLUMN     "cinema_id" INTEGER,
ADD COLUMN     "ticket_type" "booking"."TicketType" NOT NULL;

-- AlterTable
ALTER TABLE "content"."movies" ADD COLUMN     "version" TEXT;

-- AlterTable
ALTER TABLE "transaction"."transaction_tickets" DROP COLUMN "ticket_id",
ADD COLUMN     "price" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "ticketType" "booking"."TicketType" NOT NULL;

-- AlterTable
ALTER TABLE "transaction"."transactions" ADD COLUMN     "movie_snapshot_id" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "content"."movie_snapshot" (
    "id" SERIAL NOT NULL,
    "title_vi" VARCHAR(100) NOT NULL,
    "title_en" VARCHAR(100) NOT NULL,
    "slug_vi" VARCHAR(150) NOT NULL,
    "slug_en" VARCHAR(150) NOT NULL,
    "description_vi" VARCHAR(2000),
    "description_en" VARCHAR(2000),
    "thumbnail" VARCHAR(255) NOT NULL DEFAULT '',
    "premiere_date" TIMESTAMP(3),
    "duration" INTEGER,
    "country" VARCHAR(100),
    "country_code" VARCHAR(100),
    "age_condition" INTEGER DEFAULT 0,
    "movie_type" "content"."MovieType" NOT NULL DEFAULT 'TWO_D_MOVIE',
    "sub_type" "content"."SubType" NOT NULL DEFAULT 'DUBBING',
    "version" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "movie_id" INTEGER,

    CONSTRAINT "movie_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."ticket_schedule" (
    "id" SERIAL NOT NULL,
    "ticket_id" INTEGER,
    "price" DECIMAL(65,30) NOT NULL,
    "day" "booking"."Day" NOT NULL,

    CONSTRAINT "ticket_schedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."seat_booked_schedule" (
    "id" SERIAL NOT NULL,
    "schedule_id" INTEGER NOT NULL,
    "seat_id" INTEGER NOT NULL,

    CONSTRAINT "seat_booked_schedule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "movie_snapshot_slug_vi_key" ON "content"."movie_snapshot"("slug_vi");

-- CreateIndex
CREATE UNIQUE INDEX "movie_snapshot_slug_en_key" ON "content"."movie_snapshot"("slug_en");

-- AddForeignKey
ALTER TABLE "content"."movie_snapshot" ADD CONSTRAINT "movie_snapshot_movie_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "content"."movies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."tickets" ADD CONSTRAINT "tickets_cinema_id_fkey" FOREIGN KEY ("cinema_id") REFERENCES "booking"."cinemas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."ticket_schedule" ADD CONSTRAINT "ticket_schedule_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "booking"."tickets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."seat_booked_schedule" ADD CONSTRAINT "seat_booked_schedule_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "booking"."schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."seat_booked_schedule" ADD CONSTRAINT "seat_booked_schedule_seat_id_fkey" FOREIGN KEY ("seat_id") REFERENCES "booking"."seats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transactions" ADD CONSTRAINT "transactions_movie_snapshot_id_fkey" FOREIGN KEY ("movie_snapshot_id") REFERENCES "content"."movie_snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
