-- DropForeignKey
ALTER TABLE "content"."movies" DROP CONSTRAINT "movies_manufacturer_id_fkey";

-- AlterTable
ALTER TABLE "content"."movies" ALTER COLUMN "manufacturer_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "content"."movies" ADD CONSTRAINT "movies_manufacturer_id_fkey" FOREIGN KEY ("manufacturer_id") REFERENCES "content"."manufacturers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
