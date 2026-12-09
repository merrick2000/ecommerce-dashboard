CREATE TABLE "email_deliveries" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"to_email" varchar(320) NOT NULL,
	"subject" varchar(300) NOT NULL,
	"sender" varchar(320) NOT NULL,
	"provider" varchar(20) NOT NULL,
	"status" varchar(10) NOT NULL,
	"provider_id" varchar(200),
	"error" varchar(300),
	"fallback_from" varchar(20),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "email_deliveries_created_idx" ON "email_deliveries" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "email_deliveries_to_idx" ON "email_deliveries" USING btree ("to_email");