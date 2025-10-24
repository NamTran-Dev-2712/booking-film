-- CreateEnum
CREATE TYPE "auth"."Provider" AS ENUM ('GOOGLE', 'FACEBOOK', 'GITHUB');

-- AlterTable
ALTER TABLE "auth"."users" ADD COLUMN     "provider" "auth"."Provider",
ADD COLUMN     "providerId" VARCHAR(255),
ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "birthday" DROP NOT NULL,
ALTER COLUMN "sex" DROP NOT NULL;
