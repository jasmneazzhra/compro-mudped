import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_articles_status" AS ENUM('draft', 'terbit');
  CREATE TYPE "public"."enum_articles_category" AS ENUM('web3', 'blockchain', 'kripto', 'tutorial', 'kabar');
  CREATE TABLE "articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"excerpt" varchar NOT NULL,
  	"cover_id" integer,
  	"content" jsonb NOT NULL,
  	"status" "enum_articles_status" DEFAULT 'draft' NOT NULL,
  	"published_at" timestamp(3) with time zone,
  	"slug" varchar,
  	"category" "enum_articles_category" NOT NULL,
  	"author_id" integer,
  	"read_minutes" numeric,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "blog" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nav_label" varchar DEFAULT 'ARTIKEL' NOT NULL,
  	"per_page" numeric DEFAULT 9 NOT NULL,
  	"meta_title" varchar DEFAULT 'Artikel Web3, Blockchain & Kripto | Mudapedia' NOT NULL,
  	"meta_description" varchar DEFAULT 'Artikel, tutorial, dan kabar terbaru seputar Web3, blockchain, dan kripto dari tim Mudapedia.' NOT NULL,
  	"board_tag" varchar DEFAULT 'QUEST BOARD' NOT NULL,
  	"board_title" varchar DEFAULT 'Papan Quest Mudapedia' NOT NULL,
  	"board_body" varchar DEFAULT 'Artikel, tutorial, dan kabar terbaru seputar Web3, blockchain, dan kripto. Pilih quest-mu!' NOT NULL,
  	"all_label" varchar DEFAULT 'Semua' NOT NULL,
  	"filter_label" varchar DEFAULT 'Filter kategori' NOT NULL,
  	"quest_label" varchar DEFAULT 'QUEST' NOT NULL,
  	"empty_text" varchar DEFAULT 'Belum ada quest di papan ini. Cek lagi nanti ya!' NOT NULL,
  	"prev_label" varchar DEFAULT '◀ Sebelumnya' NOT NULL,
  	"next_label" varchar DEFAULT 'Berikutnya ▶' NOT NULL,
  	"page_label" varchar DEFAULT 'Halaman' NOT NULL,
  	"page_of_label" varchar DEFAULT 'dari' NOT NULL,
  	"read_more_label" varchar DEFAULT 'Baca quest ▶' NOT NULL,
  	"minutes_label" varchar DEFAULT 'menit baca' NOT NULL,
  	"by_label" varchar DEFAULT 'Oleh' NOT NULL,
  	"back_label" varchar DEFAULT '◀ Kembali ke Quest Board' NOT NULL,
  	"related_title" varchar DEFAULT 'Quest terkait' NOT NULL,
  	"cta_tag" varchar DEFAULT 'NEXT QUEST' NOT NULL,
  	"cta_title" varchar DEFAULT 'Siap memulai proyek Web3-mu?' NOT NULL,
  	"cta_body" varchar DEFAULT 'Diskusikan idemu dengan tim Mudapedia. Konsultasi awal gratis.' NOT NULL,
  	"cta_label" varchar DEFAULT '▶ Chat WhatsApp' NOT NULL,
  	"cta_message" varchar DEFAULT 'Halo Mudapedia, saya baru membaca artikel "{judul}" dan ingin konsultasi proyek.' NOT NULL,
  	"landing_tag" varchar DEFAULT 'QUEST BOARD' NOT NULL,
  	"landing_title" varchar DEFAULT 'Artikel terbaru' NOT NULL,
  	"landing_body" varchar DEFAULT 'Kabar dan tutorial terbaru dari tim Mudapedia.' NOT NULL,
  	"landing_link_label" varchar DEFAULT 'Lihat semua artikel ▶' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "articles_id" integer;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_author_id_team_members_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."team_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "articles_cover_idx" ON "articles" USING btree ("cover_id");
  CREATE INDEX "articles_published_at_idx" ON "articles" USING btree ("published_at");
  CREATE UNIQUE INDEX "articles_slug_idx" ON "articles" USING btree ("slug");
  CREATE INDEX "articles_author_idx" ON "articles" USING btree ("author_id");
  CREATE INDEX "articles_seo_seo_og_image_idx" ON "articles" USING btree ("seo_og_image_id");
  CREATE INDEX "articles_updated_at_idx" ON "articles" USING btree ("updated_at");
  CREATE INDEX "articles_created_at_idx" ON "articles" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "payload_locked_documents_rels" USING btree ("articles_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "articles" CASCADE;
  DROP TABLE "blog" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_articles_fk";
  
  DROP INDEX "payload_locked_documents_rels_articles_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "articles_id";
  DROP TYPE "public"."enum_articles_status";
  DROP TYPE "public"."enum_articles_category";`)
}
