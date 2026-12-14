CREATE TABLE "capi_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"store_id" varchar(40) NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"event" varchar(40) NOT NULL,
	"ref" varchar(60),
	"ok" boolean NOT NULL,
	"status" integer,
	"events_received" integer,
	"fbtrace_id" varchar(100),
	"error" text,
	"test" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "capi_events" ADD CONSTRAINT "capi_events_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "capi_events_store_at_idx" ON "capi_events" USING btree ("store_id","at");--> statement-breakpoint
-- Existing entries copied before the column goes away (nothing lost).
INSERT INTO "capi_events" ("store_id", "at", "event", "ref", "ok", "status", "events_received", "fbtrace_id", "error", "test")
SELECT c.store_id, coalesce((x->>'at')::timestamptz, now()), left(coalesce(x->>'event', '?'), 40), left(x->>'ref', 60), coalesce((x->>'ok')::boolean, false),
       (x->>'status')::int, (x->>'eventsReceived')::int, left(x->>'fbtraceId', 100), x->>'error', coalesce((x->>'test')::boolean, false)
FROM "checkout_settings" c, jsonb_array_elements(coalesce(c.capi_log, '[]'::jsonb)) x;--> statement-breakpoint
ALTER TABLE "checkout_settings" DROP COLUMN "capi_log";