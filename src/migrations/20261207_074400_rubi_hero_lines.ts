import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "rubi_wardrobe_hero_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  ALTER TABLE "rubi_wardrobe_hero_lines" ADD CONSTRAINT "rubi_wardrobe_hero_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "rubi_wardrobe_hero_lines_order_idx" ON "rubi_wardrobe_hero_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_hero_lines_parent_id_idx" ON "rubi_wardrobe_hero_lines" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "rubi_wardrobe_hero_lines" CASCADE;`)
}
