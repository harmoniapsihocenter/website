import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_booking_requests_status" AS ENUM('new', 'contacted', 'scheduled', 'closed');
  CREATE TYPE "public"."enum_booking_requests_urgency" AS ENUM('urgent', 'flexible');
  CREATE TYPE "public"."enum_booking_requests_language" AS ENUM('ro', 'en', 'hu');
  CREATE TYPE "public"."enum_booking_requests_locale" AS ENUM('ro', 'en', 'hu');
  CREATE TABLE "booking_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_booking_requests_status" DEFAULT 'new' NOT NULL,
  	"urgency" "enum_booking_requests_urgency" NOT NULL,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"service_id" integer,
  	"service_label" varchar NOT NULL,
  	"language" "enum_booking_requests_language" NOT NULL,
  	"specialist_id" integer,
  	"location_id" integer,
  	"online" boolean,
  	"notes" varchar,
  	"locale" "enum_booking_requests_locale" NOT NULL,
  	"internal_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "booking_requests_id" integer;
  ALTER TABLE "booking_requests" ADD CONSTRAINT "booking_requests_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "booking_requests" ADD CONSTRAINT "booking_requests_specialist_id_team_id_fk" FOREIGN KEY ("specialist_id") REFERENCES "public"."team"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "booking_requests" ADD CONSTRAINT "booking_requests_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "booking_requests_status_idx" ON "booking_requests" USING btree ("status");
  CREATE INDEX "booking_requests_service_idx" ON "booking_requests" USING btree ("service_id");
  CREATE INDEX "booking_requests_specialist_idx" ON "booking_requests" USING btree ("specialist_id");
  CREATE INDEX "booking_requests_location_idx" ON "booking_requests" USING btree ("location_id");
  CREATE INDEX "booking_requests_updated_at_idx" ON "booking_requests" USING btree ("updated_at");
  CREATE INDEX "booking_requests_created_at_idx" ON "booking_requests" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_booking_requests_fk" FOREIGN KEY ("booking_requests_id") REFERENCES "public"."booking_requests"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_booking_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("booking_requests_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "booking_requests" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "booking_requests" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_booking_requests_fk";
  
  DROP INDEX "payload_locked_documents_rels_booking_requests_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "booking_requests_id";
  DROP TYPE "public"."enum_booking_requests_status";
  DROP TYPE "public"."enum_booking_requests_urgency";
  DROP TYPE "public"."enum_booking_requests_language";
  DROP TYPE "public"."enum_booking_requests_locale";`)
}
