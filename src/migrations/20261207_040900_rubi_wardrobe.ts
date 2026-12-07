import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "rubi_wardrobe_greeting" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_random_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_reset_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_parts_gem_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_parts_mask_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_parts_cape_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_parts_weapon_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_parts_head_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe_parts_face_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "rubi_wardrobe" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'LEMARI RUBI' NOT NULL,
  	"trigger_label" varchar DEFAULT 'Ganti outfit Rubi' NOT NULL,
  	"random_label" varchar DEFAULT 'ACAK' NOT NULL,
  	"reset_label" varchar DEFAULT 'RESET' NOT NULL,
  	"close_label" varchar DEFAULT 'TUTUP' NOT NULL,
  	"parts_gem_label" varchar DEFAULT 'PERMATA' NOT NULL,
  	"parts_gem_options_ruby_label" varchar DEFAULT 'RUBY' NOT NULL,
  	"parts_gem_options_ruby_enabled" boolean DEFAULT true,
  	"parts_gem_options_sapphire_label" varchar DEFAULT 'SAFIR' NOT NULL,
  	"parts_gem_options_sapphire_enabled" boolean DEFAULT true,
  	"parts_gem_options_emerald_label" varchar DEFAULT 'ZAMRUD' NOT NULL,
  	"parts_gem_options_emerald_enabled" boolean DEFAULT true,
  	"parts_gem_options_amethyst_label" varchar DEFAULT 'AMETIS' NOT NULL,
  	"parts_gem_options_amethyst_enabled" boolean DEFAULT true,
  	"parts_gem_options_topaz_label" varchar DEFAULT 'TOPAZ' NOT NULL,
  	"parts_gem_options_topaz_enabled" boolean DEFAULT true,
  	"parts_gem_options_diamond_label" varchar DEFAULT 'BERLIAN' NOT NULL,
  	"parts_gem_options_diamond_enabled" boolean DEFAULT true,
  	"parts_mask_label" varchar DEFAULT 'TOPENG' NOT NULL,
  	"parts_mask_options_blue_label" varchar DEFAULT 'BIRU' NOT NULL,
  	"parts_mask_options_blue_enabled" boolean DEFAULT true,
  	"parts_mask_options_black_label" varchar DEFAULT 'HITAM' NOT NULL,
  	"parts_mask_options_black_enabled" boolean DEFAULT true,
  	"parts_mask_options_gold_label" varchar DEFAULT 'EMAS' NOT NULL,
  	"parts_mask_options_gold_enabled" boolean DEFAULT true,
  	"parts_mask_options_green_label" varchar DEFAULT 'HIJAU' NOT NULL,
  	"parts_mask_options_green_enabled" boolean DEFAULT true,
  	"parts_mask_options_purple_label" varchar DEFAULT 'UNGU' NOT NULL,
  	"parts_mask_options_purple_enabled" boolean DEFAULT true,
  	"parts_cape_label" varchar DEFAULT 'JUBAH' NOT NULL,
  	"parts_cape_options_blue_label" varchar DEFAULT 'BIRU' NOT NULL,
  	"parts_cape_options_blue_enabled" boolean DEFAULT true,
  	"parts_cape_options_crimson_label" varchar DEFAULT 'MERAH TUA' NOT NULL,
  	"parts_cape_options_crimson_enabled" boolean DEFAULT true,
  	"parts_cape_options_green_label" varchar DEFAULT 'HIJAU' NOT NULL,
  	"parts_cape_options_green_enabled" boolean DEFAULT true,
  	"parts_cape_options_purple_label" varchar DEFAULT 'UNGU' NOT NULL,
  	"parts_cape_options_purple_enabled" boolean DEFAULT true,
  	"parts_cape_options_black_label" varchar DEFAULT 'HITAM' NOT NULL,
  	"parts_cape_options_black_enabled" boolean DEFAULT true,
  	"parts_cape_options_white_label" varchar DEFAULT 'PUTIH' NOT NULL,
  	"parts_cape_options_white_enabled" boolean DEFAULT true,
  	"parts_weapon_label" varchar DEFAULT 'SENJATA' NOT NULL,
  	"parts_weapon_options_sword_label" varchar DEFAULT 'PEDANG' NOT NULL,
  	"parts_weapon_options_sword_enabled" boolean DEFAULT true,
  	"parts_weapon_options_staff_label" varchar DEFAULT 'TONGKAT' NOT NULL,
  	"parts_weapon_options_staff_enabled" boolean DEFAULT true,
  	"parts_weapon_options_hammer_label" varchar DEFAULT 'PALU' NOT NULL,
  	"parts_weapon_options_hammer_enabled" boolean DEFAULT true,
  	"parts_weapon_options_shield_label" varchar DEFAULT 'PERISAI' NOT NULL,
  	"parts_weapon_options_shield_enabled" boolean DEFAULT true,
  	"parts_weapon_options_none_label" varchar DEFAULT 'TANPA' NOT NULL,
  	"parts_weapon_options_none_enabled" boolean DEFAULT true,
  	"parts_head_label" varchar DEFAULT 'KEPALA' NOT NULL,
  	"parts_head_options_plain_label" varchar DEFAULT 'POLOS' NOT NULL,
  	"parts_head_options_plain_enabled" boolean DEFAULT true,
  	"parts_head_options_crown_label" varchar DEFAULT 'MAHKOTA' NOT NULL,
  	"parts_head_options_crown_enabled" boolean DEFAULT true,
  	"parts_head_options_wizard_label" varchar DEFAULT 'TOPI PENYIHIR' NOT NULL,
  	"parts_head_options_wizard_enabled" boolean DEFAULT true,
  	"parts_head_options_headband_label" varchar DEFAULT 'IKAT KEPALA' NOT NULL,
  	"parts_head_options_headband_enabled" boolean DEFAULT true,
  	"parts_face_label" varchar DEFAULT 'WAJAH' NOT NULL,
  	"parts_face_options_plain_label" varchar DEFAULT 'POLOS' NOT NULL,
  	"parts_face_options_plain_enabled" boolean DEFAULT true,
  	"parts_face_options_glasses_label" varchar DEFAULT 'KACAMATA' NOT NULL,
  	"parts_face_options_glasses_enabled" boolean DEFAULT true,
  	"parts_face_options_scarf_label" varchar DEFAULT 'SYAL' NOT NULL,
  	"parts_face_options_scarf_enabled" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "rubi_wardrobe_greeting" ADD CONSTRAINT "rubi_wardrobe_greeting_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_random_lines" ADD CONSTRAINT "rubi_wardrobe_random_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_reset_lines" ADD CONSTRAINT "rubi_wardrobe_reset_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_parts_gem_lines" ADD CONSTRAINT "rubi_wardrobe_parts_gem_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_parts_mask_lines" ADD CONSTRAINT "rubi_wardrobe_parts_mask_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_parts_cape_lines" ADD CONSTRAINT "rubi_wardrobe_parts_cape_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_parts_weapon_lines" ADD CONSTRAINT "rubi_wardrobe_parts_weapon_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_parts_head_lines" ADD CONSTRAINT "rubi_wardrobe_parts_head_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rubi_wardrobe_parts_face_lines" ADD CONSTRAINT "rubi_wardrobe_parts_face_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rubi_wardrobe"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "rubi_wardrobe_greeting_order_idx" ON "rubi_wardrobe_greeting" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_greeting_parent_id_idx" ON "rubi_wardrobe_greeting" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_random_lines_order_idx" ON "rubi_wardrobe_random_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_random_lines_parent_id_idx" ON "rubi_wardrobe_random_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_reset_lines_order_idx" ON "rubi_wardrobe_reset_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_reset_lines_parent_id_idx" ON "rubi_wardrobe_reset_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_parts_gem_lines_order_idx" ON "rubi_wardrobe_parts_gem_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_parts_gem_lines_parent_id_idx" ON "rubi_wardrobe_parts_gem_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_parts_mask_lines_order_idx" ON "rubi_wardrobe_parts_mask_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_parts_mask_lines_parent_id_idx" ON "rubi_wardrobe_parts_mask_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_parts_cape_lines_order_idx" ON "rubi_wardrobe_parts_cape_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_parts_cape_lines_parent_id_idx" ON "rubi_wardrobe_parts_cape_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_parts_weapon_lines_order_idx" ON "rubi_wardrobe_parts_weapon_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_parts_weapon_lines_parent_id_idx" ON "rubi_wardrobe_parts_weapon_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_parts_head_lines_order_idx" ON "rubi_wardrobe_parts_head_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_parts_head_lines_parent_id_idx" ON "rubi_wardrobe_parts_head_lines" USING btree ("_parent_id");
  CREATE INDEX "rubi_wardrobe_parts_face_lines_order_idx" ON "rubi_wardrobe_parts_face_lines" USING btree ("_order");
  CREATE INDEX "rubi_wardrobe_parts_face_lines_parent_id_idx" ON "rubi_wardrobe_parts_face_lines" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "rubi_wardrobe_greeting" CASCADE;
  DROP TABLE "rubi_wardrobe_random_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_reset_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_parts_gem_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_parts_mask_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_parts_cape_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_parts_weapon_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_parts_head_lines" CASCADE;
  DROP TABLE "rubi_wardrobe_parts_face_lines" CASCADE;
  DROP TABLE "rubi_wardrobe" CASCADE;`)
}
