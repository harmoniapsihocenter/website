import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "booking_requests" ADD COLUMN "cas" boolean;
  ALTER TABLE "services" ADD COLUMN "cas" boolean;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "booking_requests" DROP COLUMN "cas";
  ALTER TABLE "services" DROP COLUMN "cas";`)
}
