/*
  Warnings:

  - Added the required column `role` to the `movie_participants` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "content"."movie_participants" ADD COLUMN     "role" "content"."ParticipantType" NOT NULL;
