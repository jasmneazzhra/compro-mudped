import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "rubi_wardrobe" ADD COLUMN "hint_label" varchar DEFAULT 'GANTI GAYA!' NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "rubi_wardrobe" DROP COLUMN "hint_label";`)
}
