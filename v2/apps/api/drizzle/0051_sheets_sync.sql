CREATE TABLE "sheet_connections" (
	"store_id" varchar(40) PRIMARY KEY NOT NULL,
	"google_email" varchar(255),
	"refresh_token_enc" text NOT NULL,
	"spreadsheet_id" varchar(120),
	"spreadsheet_name" varchar(300),
	"tab" varchar(100) DEFAULT 'Commandes Zuri' NOT NULL,
	"settings" jsonb,
	"status" varchar(12) DEFAULT 'active' NOT NULL,
	"pause_reason" text,
	"pushed_at" timestamp with time zone,
	"sheet_modified_at" varchar(40),
	"last_sync_at" timestamp with time zone,
	"last_errors" jsonb,
	"created_by" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sheet_rows" (
	"store_id" varchar(40) NOT NULL,
	"order_id" varchar(40) NOT NULL,
	"values" jsonb NOT NULL,
	"error" text,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sheet_rows_store_id_order_id_pk" PRIMARY KEY("store_id","order_id")
);
--> statement-breakpoint
ALTER TABLE "sheet_connections" ADD CONSTRAINT "sheet_connections_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sheet_connections" ADD CONSTRAINT "sheet_connections_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sheet_rows" ADD CONSTRAINT "sheet_rows_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sheet_rows" ADD CONSTRAINT "sheet_rows_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;