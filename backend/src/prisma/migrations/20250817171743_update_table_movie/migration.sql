-- AlterTable
ALTER TABLE "content"."movies" ALTER COLUMN "premiere_date" DROP NOT NULL,
ALTER COLUMN "duration" DROP NOT NULL,
ALTER COLUMN "country" DROP NOT NULL,
ALTER COLUMN "age_condition" DROP NOT NULL,
ALTER COLUMN "trailerLink" DROP NOT NULL,
ALTER COLUMN "country_code" DROP NOT NULL,
ALTER COLUMN "description_en" DROP NOT NULL,
ALTER COLUMN "description_vi" DROP NOT NULL;
