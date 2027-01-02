CREATE TYPE "public"."notice_level" AS ENUM('info', 'warning', 'outage');--> statement-breakpoint
CREATE TYPE "public"."notice_scope" AS ENUM('submit');--> statement-breakpoint
CREATE TABLE "notice" (
	"id" serial PRIMARY KEY NOT NULL,
	"level" "notice_level" NOT NULL,
	"scope" "notice_scope" NOT NULL,
	"message" text NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"ended_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "notice_one_active_per_scope" ON "notice" USING btree ("scope") WHERE "notice"."ended_at" is null;