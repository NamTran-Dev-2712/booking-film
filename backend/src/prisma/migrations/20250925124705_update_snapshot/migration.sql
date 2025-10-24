/*
  Warnings:

  - A unique constraint covering the columns `[movie_id,version]` on the table `movie_snapshot` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "content"."movie_snapshot_slug_en_key";

-- DropIndex
DROP INDEX "content"."movie_snapshot_slug_vi_key";

-- CreateIndex
CREATE UNIQUE INDEX "movie_snapshot_movie_id_version_key" ON "content"."movie_snapshot"("movie_id", "version");
