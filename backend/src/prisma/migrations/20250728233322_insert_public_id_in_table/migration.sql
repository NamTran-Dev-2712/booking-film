-- AlterTable
ALTER TABLE "auth"."users" ADD COLUMN     "public_id" VARCHAR(255);

-- AlterTable
ALTER TABLE "content"."movies" ADD COLUMN     "public_id" VARCHAR(255);

-- AlterTable
ALTER TABLE "content"."participants" ADD COLUMN     "public_id" VARCHAR(255);

-- AlterTable
ALTER TABLE "public"."snacks" ADD COLUMN     "public_id" VARCHAR(255);
