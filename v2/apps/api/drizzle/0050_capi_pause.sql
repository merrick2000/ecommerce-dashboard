ALTER TABLE "checkout_settings" ADD COLUMN "capi_paused_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "checkout_settings" ADD COLUMN "capi_pause_reason" text;