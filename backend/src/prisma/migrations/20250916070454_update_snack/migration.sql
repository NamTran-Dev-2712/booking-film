/*
  Warnings:

  - A unique constraint covering the columns `[cinema_id,snack_id]` on the table `snack_cinemas` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "snack_cinemas_cinema_id_snack_id_key" ON "public"."snack_cinemas"("cinema_id", "snack_id");
