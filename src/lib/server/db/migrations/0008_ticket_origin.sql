CREATE TYPE "public"."ticket_origin" AS ENUM('booking', 'issue', 'check_in');--> statement-breakpoint
ALTER TABLE "ticket" ADD COLUMN "origin" "ticket_origin";--> statement-breakpoint
UPDATE "ticket" SET "origin" = CASE
	WHEN "code" = 'BEACON-2026' THEN 'issue'::"ticket_origin"
	WHEN "code" ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 'issue'::"ticket_origin"
	ELSE 'booking'::"ticket_origin"
END;--> statement-breakpoint
ALTER TABLE "ticket" ALTER COLUMN "origin" SET NOT NULL;
