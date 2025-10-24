-- AlterTable
ALTER TABLE "content"."participants" ALTER COLUMN "birthday" DROP NOT NULL,
ALTER COLUMN "height" DROP NOT NULL,
ALTER COLUMN "country" DROP NOT NULL;
