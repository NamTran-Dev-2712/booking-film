/*
  Warnings:

  - Added the required column `ward` to the `cinemas` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `snack_cinemas` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."SnackStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DELETED');

-- AlterTable
ALTER TABLE "booking"."cinemas" ADD COLUMN     "ward" VARCHAR(100) NOT NULL;

-- AlterTable
ALTER TABLE "public"."snack_cinemas" ADD COLUMN     "status" "public"."SnackStatus" NOT NULL;
