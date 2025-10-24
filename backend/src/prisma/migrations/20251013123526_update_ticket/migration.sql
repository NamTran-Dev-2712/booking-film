/*
  Warnings:

  - You are about to drop the column `ticket_type` on the `tickets` table. All the data in the column will be lost.
  - You are about to drop the column `ticketType` on the `transaction_tickets` table. All the data in the column will be lost.
  - Added the required column `movie_type` to the `tickets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `movieType` to the `transaction_tickets` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "booking"."tickets" DROP COLUMN "ticket_type",
ADD COLUMN     "movie_type" "content"."MovieType" NOT NULL;

-- AlterTable
ALTER TABLE "transaction"."transaction_tickets" DROP COLUMN "ticketType",
ADD COLUMN     "movieType" "content"."MovieType" NOT NULL;

-- DropEnum
DROP TYPE "booking"."TicketType";
