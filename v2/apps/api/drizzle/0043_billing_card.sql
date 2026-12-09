ALTER TABLE "billing_payments" ALTER COLUMN "amount" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "billing_payments" ALTER COLUMN "list_amount" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "renewal_provider" varchar(20);--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "renewal_ref" varchar(64);--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "renewal_canceled" boolean DEFAULT false NOT NULL;