-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "auth";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "booking";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "content";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "transaction";

-- CreateEnum
CREATE TYPE "auth"."Role" AS ENUM ('USER', 'MANAGER', 'ADMIN');

-- CreateEnum
CREATE TYPE "auth"."Sex" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "auth"."UserStatus" AS ENUM ('ACTIVE', 'BANNED', 'DELETED');

-- CreateEnum
CREATE TYPE "content"."ParticipantType" AS ENUM ('ACTOR', 'DIRECTOR');

-- CreateEnum
CREATE TYPE "content"."MovieStatus" AS ENUM ('SHOWING', 'COMING', 'INACTIVE');

-- CreateEnum
CREATE TYPE "booking"."SeatType" AS ENUM ('SINGLE', 'COUPLE');

-- CreateEnum
CREATE TYPE "public"."PopcornDrinkType" AS ENUM ('COMBO', 'DRINK', 'POPCORN');

-- CreateEnum
CREATE TYPE "booking"."SubtitleType" AS ENUM ('TWO_D_DUBBING', 'TWO_D_VIETSUB', 'THREE_D_DUBBING', 'THREE_D_VIETSUB');

-- CreateEnum
CREATE TYPE "transaction"."TransactionStatus" AS ENUM ('PENDING', 'SUCCESS');

-- CreateTable
CREATE TABLE "auth"."users" (
    "id" SERIAL NOT NULL,
    "role" "auth"."Role" NOT NULL DEFAULT 'USER',
    "full_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT,
    "avatar" TEXT,
    "birthday" TIMESTAMP(3) NOT NULL,
    "sex" "auth"."Sex" NOT NULL,
    "status" "auth"."UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."manufacturers" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manufacturers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."categories" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."participants" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "birthday" TIMESTAMP(3) NOT NULL,
    "height" INTEGER NOT NULL,
    "country" TEXT NOT NULL,
    "avatar" TEXT,
    "biography" TEXT,
    "type" "content"."ParticipantType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."movies" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "thumbnail" TEXT NOT NULL DEFAULT '',
    "premiere_date" TIMESTAMP(3) NOT NULL,
    "duration" INTEGER NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "vote_count" INTEGER NOT NULL DEFAULT 0,
    "country" TEXT NOT NULL,
    "age_condition" INTEGER NOT NULL DEFAULT 0,
    "status" "content"."MovieStatus" NOT NULL DEFAULT 'INACTIVE',
    "trailer_link" TEXT NOT NULL DEFAULT '',
    "manufacturer_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."movie_categories" (
    "id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "movie_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movie_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."movie_participants" (
    "id" SERIAL NOT NULL,
    "participant_id" INTEGER NOT NULL,
    "movie_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movie_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."cinemas" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "address_detail" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cinemas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."theaters" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "cinema_id" INTEGER NOT NULL,
    "rows" INTEGER NOT NULL,
    "columns" INTEGER NOT NULL,
    "total_seats" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "theaters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."seats" (
    "id" SERIAL NOT NULL,
    "movie_theater_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "row" INTEGER NOT NULL,
    "column" INTEGER NOT NULL,
    "is_booked" BOOLEAN NOT NULL DEFAULT false,
    "is_maintain" BOOLEAN NOT NULL DEFAULT false,
    "is_center" BOOLEAN NOT NULL DEFAULT false,
    "type" "booking"."SeatType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "seats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."tickets" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "seat_type" "booking"."SeatType" NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."snacks" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "thumbnail" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(65,30) NOT NULL,
    "type" "public"."PopcornDrinkType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "snacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."snack_cinemas" (
    "id" SERIAL NOT NULL,
    "cinema_id" INTEGER NOT NULL,
    "snack_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "snack_cinemas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking"."schedules" (
    "id" SERIAL NOT NULL,
    "cinema_id" INTEGER NOT NULL,
    "movie_theater_id" INTEGER NOT NULL,
    "movie_id" INTEGER NOT NULL,
    "release_date" TIMESTAMP(3) NOT NULL,
    "release_time" TIMESTAMP(3) NOT NULL,
    "subtitle" "booking"."SubtitleType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaction"."transactions" (
    "id" SERIAL NOT NULL,
    "order_code" BIGINT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "schedule_id" INTEGER NOT NULL,
    "total_ticket" INTEGER NOT NULL,
    "total_price" DECIMAL(65,30) NOT NULL,
    "status" "transaction"."TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaction"."transaction_tickets" (
    "id" SERIAL NOT NULL,
    "transaction_id" INTEGER NOT NULL,
    "ticket_id" INTEGER NOT NULL,
    "seat_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transaction_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaction"."transaction_snacks" (
    "id" SERIAL NOT NULL,
    "transaction_id" INTEGER NOT NULL,
    "snack_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "total_price" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transaction_snacks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "auth"."users"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "auth"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_order_code_key" ON "transaction"."transactions"("order_code");

-- AddForeignKey
ALTER TABLE "content"."movies" ADD CONSTRAINT "movies_manufacturer_id_fkey" FOREIGN KEY ("manufacturer_id") REFERENCES "content"."manufacturers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content"."movie_categories" ADD CONSTRAINT "movie_categories_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "content"."categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content"."movie_categories" ADD CONSTRAINT "movie_categories_movie_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "content"."movies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content"."movie_participants" ADD CONSTRAINT "movie_participants_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "content"."participants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content"."movie_participants" ADD CONSTRAINT "movie_participants_movie_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "content"."movies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."cinemas" ADD CONSTRAINT "cinemas_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."theaters" ADD CONSTRAINT "theaters_cinema_id_fkey" FOREIGN KEY ("cinema_id") REFERENCES "booking"."cinemas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."seats" ADD CONSTRAINT "seats_movie_theater_id_fkey" FOREIGN KEY ("movie_theater_id") REFERENCES "booking"."theaters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."snack_cinemas" ADD CONSTRAINT "snack_cinemas_cinema_id_fkey" FOREIGN KEY ("cinema_id") REFERENCES "booking"."cinemas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."snack_cinemas" ADD CONSTRAINT "snack_cinemas_snack_id_fkey" FOREIGN KEY ("snack_id") REFERENCES "public"."snacks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."schedules" ADD CONSTRAINT "schedules_cinema_id_fkey" FOREIGN KEY ("cinema_id") REFERENCES "booking"."cinemas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."schedules" ADD CONSTRAINT "schedules_movie_theater_id_fkey" FOREIGN KEY ("movie_theater_id") REFERENCES "booking"."theaters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking"."schedules" ADD CONSTRAINT "schedules_movie_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "content"."movies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transactions" ADD CONSTRAINT "transactions_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "booking"."schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transaction_tickets" ADD CONSTRAINT "transaction_tickets_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transaction"."transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transaction_tickets" ADD CONSTRAINT "transaction_tickets_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "booking"."tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transaction_tickets" ADD CONSTRAINT "transaction_tickets_seat_id_fkey" FOREIGN KEY ("seat_id") REFERENCES "booking"."seats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transaction_snacks" ADD CONSTRAINT "transaction_snacks_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transaction"."transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction"."transaction_snacks" ADD CONSTRAINT "transaction_snacks_snack_id_fkey" FOREIGN KEY ("snack_id") REFERENCES "public"."snacks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
