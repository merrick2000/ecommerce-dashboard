ALTER TABLE "contact_messages" ADD COLUMN "mailbox" varchar(120);--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "subject" varchar(300);--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "html" text;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "attachments" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "last_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
UPDATE "contact_messages" SET "last_at" = coalesce(("replies"->-1->>'at')::timestamptz, "created_at");--> statement-breakpoint
CREATE INDEX "contact_messages_last_idx" ON "contact_messages" USING btree ("last_at");
