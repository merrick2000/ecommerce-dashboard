CREATE TABLE "whop_subaccounts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"store_id" varchar(40) NOT NULL,
	"status" varchar(12) DEFAULT 'pending' NOT NULL,
	"product_url" varchar(500) NOT NULL,
	"social_url" varchar(500) NOT NULL,
	"note" varchar(1000),
	"terms_accepted_at" timestamp with time zone NOT NULL,
	"terms_accepted_ip" varchar(64),
	"fee_snapshot" jsonb NOT NULL,
	"rejection_reason" varchar(500),
	"account_id" varchar(64),
	"mode" varchar(10),
	"kyc_status" varchar(16) DEFAULT 'not_started' NOT NULL,
	"payouts_active" boolean DEFAULT false NOT NULL,
	"kyc_checked_at" timestamp with time zone,
	"reviewed_by" bigint,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "whop_subaccounts_store_id_unique" UNIQUE("store_id")
);
--> statement-breakpoint
ALTER TABLE "whop_subaccounts" ADD CONSTRAINT "whop_subaccounts_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "whop_subaccounts" ADD CONSTRAINT "whop_subaccounts_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;