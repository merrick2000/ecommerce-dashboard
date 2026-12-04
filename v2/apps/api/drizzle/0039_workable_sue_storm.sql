ALTER TABLE "billing_payments" ADD COLUMN IF NOT EXISTS "method" varchar(80);--> statement-breakpoint
ALTER TABLE "billing_payments" ADD COLUMN IF NOT EXISTS "note" varchar(300);--> statement-breakpoint
ALTER TABLE "billing_payments" ADD COLUMN IF NOT EXISTS "proof_key" varchar(255);--> statement-breakpoint
ALTER TABLE "billing_payments" ADD COLUMN IF NOT EXISTS "list_amount" integer;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD COLUMN IF NOT EXISTS "recorded_by" bigint;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD CONSTRAINT "billing_payments_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
