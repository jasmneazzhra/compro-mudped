import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_packages_band" AS ENUM('ruby', 'orange', 'gold', 'teal', 'blue', 'violet', 'green', 'pink', 'grey');
  CREATE TYPE "public"."enum_partners_color" AS ENUM('ruby', 'orange', 'gold', 'teal', 'blue', 'violet', 'green', 'pink', 'grey');
  CREATE TYPE "public"."enum_team_members_hair" AS ENUM('black', 'brown', 'darkBrown', 'chestnut');
  CREATE TYPE "public"."enum_team_members_shirt" AS ENUM('ruby', 'orange', 'gold', 'teal', 'blue', 'violet', 'green', 'pink', 'grey');
  CREATE TYPE "public"."enum_intern_batches_members_hair" AS ENUM('black', 'brown', 'darkBrown', 'chestnut');
  CREATE TYPE "public"."enum_intern_batches_members_shirt" AS ENUM('ruby', 'orange', 'gold', 'teal', 'blue', 'violet', 'green', 'pink', 'grey');
  CREATE TYPE "public"."enum_home_monsters_items_color" AS ENUM('ruby', 'orange', 'gold', 'teal', 'blue', 'violet', 'green', 'pink', 'grey');
  CREATE TYPE "public"."enum_home_services_islands_flag" AS ENUM('ruby', 'orange', 'gold', 'teal', 'blue', 'violet', 'green', 'pink', 'grey');
  CREATE TYPE "public"."enum_site_settings_nav_target" AS ENUM('level-0', 'level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'level-6', 'level-7', 'mulai');
  CREATE TYPE "public"."enum_site_settings_footer_nav_target" AS ENUM('level-0', 'level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'level-6', 'level-7', 'mulai');
  CREATE TABLE "packages_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "packages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"name" varchar NOT NULL,
  	"level" varchar NOT NULL,
  	"band" "enum_packages_band" DEFAULT 'teal' NOT NULL,
  	"summary" varchar NOT NULL,
  	"price" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"name" varchar NOT NULL,
  	"initials" varchar NOT NULL,
  	"color" "enum_partners_color" DEFAULT 'blue' NOT NULL,
  	"logo_id" integer,
  	"depth" numeric DEFAULT 50,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "team_members" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"photo_id" integer,
  	"hair" "enum_team_members_hair",
  	"shirt" "enum_team_members_shirt" DEFAULT 'green' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "intern_batches_members" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"photo_id" integer,
  	"hair" "enum_intern_batches_members_hair",
  	"shirt" "enum_intern_batches_members_shirt"
  );
  
  CREATE TABLE "intern_batches" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"start_date" timestamp(3) with time zone NOT NULL,
  	"end_date" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"packages_id" integer,
  	"partners_id" integer,
  	"team_members_id" integer,
  	"intern_batches_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_monsters_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"color" "enum_home_monsters_items_color" DEFAULT 'violet' NOT NULL,
  	"hint" varchar NOT NULL,
  	"fix" varchar NOT NULL
  );
  
  CREATE TABLE "home_services_networks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "home_services_islands_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "home_services_islands" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"flag" "enum_home_services_islands_flag" DEFAULT 'ruby' NOT NULL,
  	"desc" varchar NOT NULL
  );
  
  CREATE TABLE "home_about_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_tag" varchar NOT NULL,
  	"hero_title" varchar NOT NULL,
  	"hero_body" varchar NOT NULL,
  	"hero_start_label" varchar NOT NULL,
  	"hero_bubble" varchar NOT NULL,
  	"hero_sign" varchar NOT NULL,
  	"monsters_tag" varchar NOT NULL,
  	"monsters_title" varchar NOT NULL,
  	"monsters_body" varchar NOT NULL,
  	"monsters_bubble" varchar NOT NULL,
  	"monsters_reward_label" varchar NOT NULL,
  	"monsters_counter_label" varchar NOT NULL,
  	"monsters_done_label" varchar NOT NULL,
  	"services_tag" varchar NOT NULL,
  	"services_title" varchar NOT NULL,
  	"services_body" varchar NOT NULL,
  	"services_networks_label" varchar NOT NULL,
  	"services_world_prefix" varchar NOT NULL,
  	"shop_tag" varchar NOT NULL,
  	"shop_title" varchar NOT NULL,
  	"shop_body" varchar NOT NULL,
  	"shop_sign" varchar NOT NULL,
  	"shop_unit_label" varchar NOT NULL,
  	"shop_cta_label" varchar NOT NULL,
  	"gallery_banner" varchar NOT NULL,
  	"gallery_tag" varchar NOT NULL,
  	"gallery_title" varchar NOT NULL,
  	"gallery_body" varchar NOT NULL,
  	"gallery_unlocked_label" varchar NOT NULL,
  	"team_tag" varchar NOT NULL,
  	"team_title" varchar NOT NULL,
  	"team_body" varchar NOT NULL,
  	"team_bg_word1" varchar NOT NULL,
  	"team_bg_word2" varchar NOT NULL,
  	"team_lead_label" varchar NOT NULL,
  	"team_guild_title" varchar NOT NULL,
  	"team_guild_group_label" varchar NOT NULL,
  	"team_status_now" varchar NOT NULL,
  	"team_status_past" varchar NOT NULL,
  	"team_status_next" varchar NOT NULL,
  	"team_member_now" varchar NOT NULL,
  	"team_member_past" varchar NOT NULL,
  	"team_member_next" varchar NOT NULL,
  	"about_tag" varchar NOT NULL,
  	"about_title" varchar NOT NULL,
  	"about_speaker" varchar NOT NULL,
  	"about_group_label" varchar NOT NULL,
  	"faq_tag" varchar NOT NULL,
  	"faq_title" varchar NOT NULL,
  	"faq_body" varchar NOT NULL,
  	"faq_bubble" varchar NOT NULL,
  	"final_game_clear" varchar NOT NULL,
  	"final_tag" varchar NOT NULL,
  	"final_title" varchar NOT NULL,
  	"final_body" varchar NOT NULL,
  	"final_wa_label" varchar NOT NULL,
  	"final_phone_label" varchar NOT NULL,
  	"final_hours_label" varchar NOT NULL,
  	"final_phone_info_label" varchar NOT NULL,
  	"final_address_label" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"target" "enum_site_settings_nav_target" NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"target" "enum_site_settings_footer_nav_target" NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar NOT NULL,
  	"company_name" varchar,
  	"meta_title" varchar NOT NULL,
  	"meta_description" varchar NOT NULL,
  	"wa_number" varchar NOT NULL,
  	"wa_message" varchar NOT NULL,
  	"package_message" varchar NOT NULL,
  	"phone_display" varchar NOT NULL,
  	"phone_tel" varchar NOT NULL,
  	"hours" varchar NOT NULL,
  	"address" varchar NOT NULL,
  	"exp_label" varchar NOT NULL,
  	"cta_label" varchar NOT NULL,
  	"copyright" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "packages_rows" ADD CONSTRAINT "packages_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_members" ADD CONSTRAINT "team_members_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "intern_batches_members" ADD CONSTRAINT "intern_batches_members_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "intern_batches_members" ADD CONSTRAINT "intern_batches_members_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."intern_batches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_packages_fk" FOREIGN KEY ("packages_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_team_members_fk" FOREIGN KEY ("team_members_id") REFERENCES "public"."team_members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_intern_batches_fk" FOREIGN KEY ("intern_batches_id") REFERENCES "public"."intern_batches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_monsters_items" ADD CONSTRAINT "home_monsters_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_services_networks" ADD CONSTRAINT "home_services_networks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_services_islands_items" ADD CONSTRAINT "home_services_islands_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_services_islands"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_services_islands" ADD CONSTRAINT "home_services_islands_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_about_entries" ADD CONSTRAINT "home_about_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_faq_items" ADD CONSTRAINT "home_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_nav" ADD CONSTRAINT "site_settings_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_nav" ADD CONSTRAINT "site_settings_footer_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "packages_rows_order_idx" ON "packages_rows" USING btree ("_order");
  CREATE INDEX "packages_rows_parent_id_idx" ON "packages_rows" USING btree ("_parent_id");
  CREATE INDEX "packages__order_idx" ON "packages" USING btree ("_order");
  CREATE INDEX "packages_updated_at_idx" ON "packages" USING btree ("updated_at");
  CREATE INDEX "packages_created_at_idx" ON "packages" USING btree ("created_at");
  CREATE INDEX "partners__order_idx" ON "partners" USING btree ("_order");
  CREATE INDEX "partners_logo_idx" ON "partners" USING btree ("logo_id");
  CREATE INDEX "partners_updated_at_idx" ON "partners" USING btree ("updated_at");
  CREATE INDEX "partners_created_at_idx" ON "partners" USING btree ("created_at");
  CREATE INDEX "team_members__order_idx" ON "team_members" USING btree ("_order");
  CREATE INDEX "team_members_photo_idx" ON "team_members" USING btree ("photo_id");
  CREATE INDEX "team_members_updated_at_idx" ON "team_members" USING btree ("updated_at");
  CREATE INDEX "team_members_created_at_idx" ON "team_members" USING btree ("created_at");
  CREATE INDEX "intern_batches_members_order_idx" ON "intern_batches_members" USING btree ("_order");
  CREATE INDEX "intern_batches_members_parent_id_idx" ON "intern_batches_members" USING btree ("_parent_id");
  CREATE INDEX "intern_batches_members_photo_idx" ON "intern_batches_members" USING btree ("photo_id");
  CREATE INDEX "intern_batches_updated_at_idx" ON "intern_batches" USING btree ("updated_at");
  CREATE INDEX "intern_batches_created_at_idx" ON "intern_batches" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_packages_id_idx" ON "payload_locked_documents_rels" USING btree ("packages_id");
  CREATE INDEX "payload_locked_documents_rels_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_team_members_id_idx" ON "payload_locked_documents_rels" USING btree ("team_members_id");
  CREATE INDEX "payload_locked_documents_rels_intern_batches_id_idx" ON "payload_locked_documents_rels" USING btree ("intern_batches_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_monsters_items_order_idx" ON "home_monsters_items" USING btree ("_order");
  CREATE INDEX "home_monsters_items_parent_id_idx" ON "home_monsters_items" USING btree ("_parent_id");
  CREATE INDEX "home_services_networks_order_idx" ON "home_services_networks" USING btree ("_order");
  CREATE INDEX "home_services_networks_parent_id_idx" ON "home_services_networks" USING btree ("_parent_id");
  CREATE INDEX "home_services_islands_items_order_idx" ON "home_services_islands_items" USING btree ("_order");
  CREATE INDEX "home_services_islands_items_parent_id_idx" ON "home_services_islands_items" USING btree ("_parent_id");
  CREATE INDEX "home_services_islands_order_idx" ON "home_services_islands" USING btree ("_order");
  CREATE INDEX "home_services_islands_parent_id_idx" ON "home_services_islands" USING btree ("_parent_id");
  CREATE INDEX "home_about_entries_order_idx" ON "home_about_entries" USING btree ("_order");
  CREATE INDEX "home_about_entries_parent_id_idx" ON "home_about_entries" USING btree ("_parent_id");
  CREATE INDEX "home_faq_items_order_idx" ON "home_faq_items" USING btree ("_order");
  CREATE INDEX "home_faq_items_parent_id_idx" ON "home_faq_items" USING btree ("_parent_id");
  CREATE INDEX "site_settings_nav_order_idx" ON "site_settings_nav" USING btree ("_order");
  CREATE INDEX "site_settings_nav_parent_id_idx" ON "site_settings_nav" USING btree ("_parent_id");
  CREATE INDEX "site_settings_footer_nav_order_idx" ON "site_settings_footer_nav" USING btree ("_order");
  CREATE INDEX "site_settings_footer_nav_parent_id_idx" ON "site_settings_footer_nav" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "packages_rows" CASCADE;
  DROP TABLE "packages" CASCADE;
  DROP TABLE "partners" CASCADE;
  DROP TABLE "team_members" CASCADE;
  DROP TABLE "intern_batches_members" CASCADE;
  DROP TABLE "intern_batches" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "home_monsters_items" CASCADE;
  DROP TABLE "home_services_networks" CASCADE;
  DROP TABLE "home_services_islands_items" CASCADE;
  DROP TABLE "home_services_islands" CASCADE;
  DROP TABLE "home_about_entries" CASCADE;
  DROP TABLE "home_faq_items" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "site_settings_nav" CASCADE;
  DROP TABLE "site_settings_footer_nav" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TYPE "public"."enum_packages_band";
  DROP TYPE "public"."enum_partners_color";
  DROP TYPE "public"."enum_team_members_hair";
  DROP TYPE "public"."enum_team_members_shirt";
  DROP TYPE "public"."enum_intern_batches_members_hair";
  DROP TYPE "public"."enum_intern_batches_members_shirt";
  DROP TYPE "public"."enum_home_monsters_items_color";
  DROP TYPE "public"."enum_home_services_islands_flag";
  DROP TYPE "public"."enum_site_settings_nav_target";
  DROP TYPE "public"."enum_site_settings_footer_nav_target";`)
}
