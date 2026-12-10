CREATE TABLE "traffic_daily" (
	"store_id" varchar(40) NOT NULL,
	"day" date NOT NULL,
	"product_id" varchar(40) DEFAULT '' NOT NULL,
	"visitors" integer DEFAULT 0 NOT NULL,
	"new_visitors" integer DEFAULT 0 NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"engaged" integer DEFAULT 0 NOT NULL,
	"scrolled" integer DEFAULT 0 NOT NULL,
	"clicked" integer DEFAULT 0 NOT NULL,
	"started" integer DEFAULT 0 NOT NULL,
	"checkouts" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "traffic_daily_store_id_day_product_id_pk" PRIMARY KEY("store_id","day","product_id")
);
--> statement-breakpoint
CREATE TABLE "traffic_daily_dims" (
	"store_id" varchar(40) NOT NULL,
	"day" date NOT NULL,
	"dim" varchar(12) NOT NULL,
	"key" varchar(255) NOT NULL,
	"visitors" integer DEFAULT 0 NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	"paid_visitors" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "traffic_daily_dims_store_id_day_dim_key_pk" PRIMARY KEY("store_id","day","dim","key")
);
--> statement-breakpoint
CREATE TABLE "traffic_monthly" (
	"store_id" varchar(40) NOT NULL,
	"month" date NOT NULL,
	"product_id" varchar(40) DEFAULT '' NOT NULL,
	"visitors" integer DEFAULT 0 NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "traffic_monthly_store_id_month_product_id_pk" PRIMARY KEY("store_id","month","product_id")
);
--> statement-breakpoint
-- page_events becomes partitioned by month (created_at). Copy under an EXCLUSIVE lock (reads still work,
-- writes wait), no timeout: the copy may take longer than the usual 20 s on a big table.
SET LOCAL statement_timeout = 0;--> statement-breakpoint
SET LOCAL lock_timeout = '120s';--> statement-breakpoint
LOCK TABLE "page_events" IN EXCLUSIVE MODE;--> statement-breakpoint
CREATE TABLE "page_events_new" (LIKE "page_events" INCLUDING DEFAULTS) PARTITION BY RANGE ("created_at");--> statement-breakpoint
ALTER TABLE "page_events_new" ADD CONSTRAINT "page_events_new_pkey" PRIMARY KEY ("id", "created_at");--> statement-breakpoint
CREATE TABLE "page_events_default" PARTITION OF "page_events_new" DEFAULT;--> statement-breakpoint
DO $$
DECLARE m date; last date;
BEGIN
  SELECT coalesce(date_trunc('month', min(created_at))::date, date_trunc('month', now())::date) INTO m FROM page_events;
  last := (date_trunc('month', now()) + interval '3 months')::date;
  WHILE m < last LOOP
    EXECUTE format('CREATE TABLE %I PARTITION OF page_events_new FOR VALUES FROM (%L) TO (%L)', 'page_events_' || to_char(m, 'YYYY_MM'), m, (m + interval '1 month')::date);
    m := (m + interval '1 month')::date;
  END LOOP;
END $$;--> statement-breakpoint
INSERT INTO "page_events_new" SELECT * FROM "page_events";--> statement-breakpoint
ALTER SEQUENCE "page_events_id_seq" OWNED BY NONE;--> statement-breakpoint
DROP TABLE "page_events";--> statement-breakpoint
ALTER TABLE "page_events_new" RENAME TO "page_events";--> statement-breakpoint
ALTER TABLE "page_events" RENAME CONSTRAINT "page_events_new_pkey" TO "page_events_pkey";--> statement-breakpoint
ALTER SEQUENCE "page_events_id_seq" OWNED BY "page_events"."id";--> statement-breakpoint
ALTER TABLE "page_events" ADD CONSTRAINT "page_events_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_events" ADD CONSTRAINT "page_events_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "page_events_store_created_idx" ON "page_events" USING btree ("store_id","created_at");--> statement-breakpoint
CREATE INDEX "page_events_store_type_idx" ON "page_events" USING btree ("store_id","event_type","created_at");--> statement-breakpoint
CREATE INDEX "page_events_store_visitor_idx" ON "page_events" USING btree ("store_id","visitor_id");--> statement-breakpoint
CREATE INDEX "page_events_store_session_idx" ON "page_events" USING btree ("store_id","session_id");--> statement-breakpoint
ALTER TABLE "traffic_daily" ADD CONSTRAINT "traffic_daily_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "traffic_daily_dims" ADD CONSTRAINT "traffic_daily_dims_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "traffic_monthly" ADD CONSTRAINT "traffic_monthly_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;