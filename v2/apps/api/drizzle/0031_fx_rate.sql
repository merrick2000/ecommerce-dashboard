ALTER TABLE "orders" ADD COLUMN "po_charged_amount" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "po_charged_currency" varchar(5);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "fx_rate" numeric(20, 10);