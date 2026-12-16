CREATE TYPE "public"."ticket_status" AS ENUM('active', 'revoked');--> statement-breakpoint
ALTER TABLE "ticket" ADD COLUMN "status" "ticket_status" DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "ticket" ADD COLUMN "revoked_at" timestamp;--> statement-breakpoint
ALTER TABLE "ticket" ADD COLUMN "revoked_by" uuid;