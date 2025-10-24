/*
  Warnings:

  - You are about to drop the column `provider` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `providerId` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "auth"."users" DROP COLUMN "provider",
DROP COLUMN "providerId",
ADD COLUMN     "token" VARCHAR(255);

-- DropEnum
DROP TYPE "auth"."Provider";
