CREATE TABLE "screening" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"category_order" integer[] DEFAULT '{}' NOT NULL,
	"seed" integer NOT NULL,
	"locked" boolean DEFAULT false NOT NULL,
	"frozen_entry_order" varchar(255)[] DEFAULT '{}' NOT NULL,
	"category_card_ms" integer DEFAULT 5000 NOT NULL,
	"entry_card_ms" integer DEFAULT 5000 NOT NULL,
	"still_ms" integer DEFAULT 15000 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "screening_event_id_unique" UNIQUE("event_id")
);
--> statement-breakpoint
ALTER TABLE "screening" ADD CONSTRAINT "screening_event_id_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."event"("id") ON DELETE cascade ON UPDATE no action;