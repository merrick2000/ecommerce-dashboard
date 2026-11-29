ALTER TABLE "stores" ADD COLUMN "custom_domain_cf_id" varchar(64);--> statement-breakpoint
ALTER TABLE "stores" ADD COLUMN "custom_domain_route_id" varchar(64);--> statement-breakpoint
ALTER TABLE "stores" ADD COLUMN "custom_domain_state" jsonb;