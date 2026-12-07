CREATE TABLE "payment_webhook_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"account_id" bigint NOT NULL,
	"provider" varchar(20) NOT NULL,
	"dedupe_key" varchar(64) NOT NULL,
	"raw" text NOT NULL,
	"headers" jsonb NOT NULL,
	"status" varchar(12) DEFAULT 'received' NOT NULL,
	"kind" varchar(10),
	"attempts" integer DEFAULT 0 NOT NULL,
	"outcome" varchar(255),
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "payment_transactions" ADD COLUMN "charge_amount" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "payment_transactions" ADD COLUMN "charge_currency" varchar(5);--> statement-breakpoint
ALTER TABLE "payment_transactions" ADD COLUMN "fx_rate" numeric(20, 10);--> statement-breakpoint
ALTER TABLE "payment_webhook_events" ADD CONSTRAINT "payment_webhook_events_account_id_payment_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."payment_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "payment_webhook_events_dedupe_uq" ON "payment_webhook_events" USING btree ("account_id","dedupe_key");--> statement-breakpoint
CREATE INDEX "payment_webhook_events_status_idx" ON "payment_webhook_events" USING btree ("status","received_at");